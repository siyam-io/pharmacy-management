import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PrismaClient,
  Role,
  SaleSource,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEMO_CATEGORIES,
  DEMO_CUSTOMERS,
  DEMO_MEDICINES,
  DEMO_SUPPLIERS,
} from "./demo-data";

const prisma = new PrismaClient();

function createRng(seed = 20261207) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

async function main() {
  const rand = createRng();
  const now = new Date();
  console.log("Cleaning existing transactional & demo data...");

  await prisma.$transaction([
    prisma.paymentLog.deleteMany(),
    prisma.saleItem.deleteMany(),
    prisma.sale.deleteMany(),
    prisma.purchaseItem.deleteMany(),
    prisma.purchase.deleteMany(),
    prisma.expense.deleteMany(),
    prisma.medicineBatch.deleteMany(),
    prisma.medicine.deleteMany(),
    prisma.category.deleteMany(),
    prisma.supplier.deleteMany(),
    prisma.user.deleteMany({
      where: { email: { notIn: ["admin@pharma.local", "staff@pharma.local"] } },
    }),
  ]);

  // 1. Core + Additional Users
  const adminHash = await bcrypt.hash("Admin@123", 12);
  const staffHash = await bcrypt.hash("Staff@123", 12);
  const custHash = await bcrypt.hash("Customer@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@pharma.local" },
    update: { name: "Dr. Ayesha Rahman", role: Role.ADMIN, isActive: true },
    create: {
      name: "Dr. Ayesha Rahman",
      email: "admin@pharma.local",
      phone: "+8801711000001",
      passwordHash: adminHash,
      address: "House 12, Road 5, Dhanmondi, Dhaka",
      role: Role.ADMIN,
      isActive: true,
    },
  });

  const staff1 = await prisma.user.upsert({
    where: { email: "staff@pharma.local" },
    update: { name: "Tariqul Islam", role: Role.STAFF, isActive: true },
    create: {
      name: "Tariqul Islam",
      email: "staff@pharma.local",
      phone: "+8801711000002",
      passwordHash: staffHash,
      address: "Sector 7, Uttara, Dhaka",
      role: Role.STAFF,
      isActive: true,
    },
  });

  const pharmacist = await prisma.user.create({
    data: {
      name: "Dr. Nafisa Chowdhury",
      email: "pharmacist@pharma.local",
      phone: "+8801711000003",
      passwordHash: staffHash,
      address: "Road 11, Banani, Dhaka",
      role: Role.PHARMACIST,
      isActive: true,
    },
  });

  const staff2 = await prisma.user.create({
    data: {
      name: "Rakibul Hasan",
      email: "counter2@pharma.local",
      phone: "+8801711000004",
      passwordHash: staffHash,
      address: "Mirpur 10, Dhaka",
      role: Role.STAFF,
      isActive: true,
    },
  });

  const staffUsers = [admin, staff1, pharmacist, staff2];

  const customers = await Promise.all(
    DEMO_CUSTOMERS.map((c, idx) =>
      prisma.user.create({
        data: {
          name: c.name,
          email: `customer${idx + 1}@example.com`,
          phone: c.phone,
          address: c.address,
          passwordHash: custHash,
          role: Role.CUSTOMER,
          isActive: true,
          createdAt: addDays(now, -Math.floor(rand() * 175)),
        },
      })
    )
  );

  // Ensure SystemSetting
  const existingSetting = await prisma.systemSetting.findFirst();
  if (!existingSetting) {
    await prisma.systemSetting.create({
      data: {
        pharmacyName: "MedCare Pharmacy",
        tagline: "Trusted Healthcare & Genuine Medicines",
        phone: "+8801700000000",
        email: "support@medcare.local",
        address: "House 24, Road 11, Banani, Dhaka 1213",
        operatingHours: "Sat - Thu, 9:00 AM - 10:00 PM",
        currency: "BDT",
        taxRate: 0,
        codChargeInsideDhaka: 60,
        codChargeOutsideDhaka: 120,
      },
    });
  }

  // 2. Categories & Suppliers
  const categoryMap = new Map<string, string>();
  for (const cat of DEMO_CATEGORIES) {
    const created = await prisma.category.create({ data: cat });
    categoryMap.set(cat.slug, created.id);
  }

  const suppliers = await Promise.all(
    DEMO_SUPPLIERS.map((s) => prisma.supplier.create({ data: s }))
  );

  // 3. Medicines
  const medicines = await Promise.all(
    DEMO_MEDICINES.map((m) => {
      const pps = m.unitType === "STRIP" ? (m.piecesPerStrip ?? 10) : 1;
      const threshold = m.unitType === "STRIP" && !m.piecesPerStrip ? m.lowStockThreshold * pps : m.lowStockThreshold;
      return prisma.medicine.create({
        data: {
          name: m.name,
          genericName: m.genericName,
          slug: m.slug,
          manufacturer: m.manufacturer,
          sku: m.sku,
          description: `${m.name} (${m.genericName}) by ${m.manufacturer}.`,
          unitType: m.unitType,
          piecesPerStrip: pps,
          sellingPrice: m.sellingPrice,
          lowStockThreshold: threshold,
          isActive: true,
          categoryId: categoryMap.get(m.categorySlug)!,
        },
      });
    })
  );

  // 4. Purchases & MedicineBatches (54 purchases across 180 days)
  interface ActiveBatchRef {
    id: string;
    medicineId: string;
    piecesPerStrip: number;
    sellingPrice: number;
    purchasePrice: number;
    quantity: number;
  }
  const activeBatchesByMed = new Map<string, ActiveBatchRef[]>();

  for (let pIdx = 0; pIdx < 54; pIdx++) {
    const daysAgo = 180 - Math.floor((pIdx / 54) * 176);
    const purchaseDate = addDays(now, -daysAgo);
    const supplier = suppliers[pIdx % suppliers.length];
    const actor = staffUsers[pIdx % 2];
    const itemsCount = 2 + Math.floor(rand() * 3);

    const pickedMeds = Array.from({ length: itemsCount }, (_, k) => {
      const idx = (pIdx * 3 + k) % medicines.length;
      return { med: medicines[idx], spec: DEMO_MEDICINES[idx] };
    });

    const purchaseItemsPayload = pickedMeds.map(({ med, spec }, idx) => {
      const pps = med.piecesPerStrip;
      const stripQty = spec.isLowStock
        ? Math.max(2, Math.floor((med.lowStockThreshold / pps) * 0.4))
        : 60 + Math.floor(rand() * 80);
      const pieceQty = stripQty * pps;
      const expiryDate = addDays(now, 210 + Math.floor(rand() * 480));
      const batchNumber = `B-${daysAgo}-${pIdx}${idx}`;
      return {
        medicineId: med.id,
        piecesPerStrip: pps,
        batchNumber,
        expiryDate,
        quantity: stripQty,
        pieceQty,
        unitCost: spec.costPrice,
        subtotal: Number((stripQty * spec.costPrice).toFixed(2)),
        sellingPrice: spec.sellingPrice,
      };
    });

    const totalAmount = purchaseItemsPayload.reduce((s, it) => s + it.subtotal, 0);
    const invDate = purchaseDate.toISOString().slice(0, 10).replace(/-/g, "");

    await prisma.purchase.create({
      data: {
        invoiceNo: `PUR-${invDate}-${String(pIdx + 1).padStart(4, "0")}`,
        supplierId: supplier.id,
        totalAmount: Number(totalAmount.toFixed(2)),
        purchaseDate,
        createdAt: purchaseDate,
        createdById: actor.id,
        items: {
          create: purchaseItemsPayload.map((it) => ({
            medicineId: it.medicineId,
            batchNumber: it.batchNumber,
            expiryDate: it.expiryDate,
            quantity: it.quantity,
            unitCost: it.unitCost,
            subtotal: it.subtotal,
          })),
        },
      },
    });

    for (const it of purchaseItemsPayload) {
      const batch = await prisma.medicineBatch.create({
        data: {
          medicineId: it.medicineId,
          supplierId: supplier.id,
          batchNumber: it.batchNumber,
          expiryDate: it.expiryDate,
          purchasePrice: it.unitCost,
          initialQuantity: it.pieceQty,
          quantity: it.pieceQty,
          receivedAt: purchaseDate,
        },
      });
      const list = activeBatchesByMed.get(it.medicineId) ?? [];
      list.push({
        id: batch.id,
        medicineId: it.medicineId,
        piecesPerStrip: it.piecesPerStrip,
        sellingPrice: it.sellingPrice,
        purchasePrice: it.unitCost,
        quantity: it.pieceQty,
      });
      activeBatchesByMed.set(it.medicineId, list);
    }
  }

  // Add explicit Expiring-Soon (15-28 days) & Expired batches
  for (let i = 0; i < DEMO_MEDICINES.length; i++) {
    const spec = DEMO_MEDICINES[i];
    const med = medicines[i];
    if (spec.hasExpiringSoon) {
      await prisma.medicineBatch.create({
        data: {
          medicineId: med.id,
          supplierId: suppliers[i % suppliers.length].id,
          batchNumber: `EXP-SOON-${i + 1}`,
          expiryDate: addDays(now, 15 + (i % 13)),
          purchasePrice: spec.costPrice,
          initialQuantity: 30,
          quantity: 12 + (i % 10),
          receivedAt: addDays(now, -120),
        },
      });
    }
    if (spec.hasExpired) {
      await prisma.medicineBatch.create({
        data: {
          medicineId: med.id,
          supplierId: suppliers[i % suppliers.length].id,
          batchNumber: `EXPIRED-${i + 1}`,
          expiryDate: addDays(now, -(5 + (i % 15))),
          purchasePrice: spec.costPrice,
          initialQuantity: 25,
          quantity: 4 + (i % 5),
          receivedAt: addDays(now, -175),
        },
      });
    }
  }

  // 5. Sales, SaleItems & PaymentLogs across all 180 days (450+ sales)
  let saleSeq = 0;
  for (let dayOffset = 179; dayOffset >= 0; dayOffset--) {
    const baseDate = addDays(now, -dayOffset);
    const isRecent = dayOffset < 30;
    const dailyCount = isRecent
      ? 3 + Math.floor(rand() * 3) // 3-5 sales/day in last 30 days
      : 2 + Math.floor(rand() * 2); // 2-3 sales/day earlier

    for (let s = 0; s < dailyCount; s++) {
      saleSeq++;
      const saleDate = new Date(baseDate);
      saleDate.setHours(9 + Math.floor(rand() * 12), Math.floor(rand() * 60), 0, 0);

      const isPos = rand() < 0.7;
      const source = isPos ? SaleSource.POS : SaleSource.ONLINE;
      const customer = customers[Math.floor(rand() * customers.length)];
      const staff = staffUsers[Math.floor(rand() * staffUsers.length)];

      const statusRoll = rand();
      let paymentMethod: PaymentMethod = PaymentMethod.CASH;
      let paymentStatus: PaymentStatus = PaymentStatus.PAID;
      let orderStatus: OrderStatus = OrderStatus.DELIVERED;

      if (!isPos) {
        paymentMethod = rand() < 0.55 ? PaymentMethod.SSLCOMMERZ : PaymentMethod.COD;
        if (statusRoll < 0.05) {
          paymentStatus = paymentMethod === PaymentMethod.SSLCOMMERZ ? PaymentStatus.FAILED : PaymentStatus.CANCELLED;
          orderStatus = OrderStatus.CANCELLED;
        } else if (dayOffset < 5 && statusRoll < 0.35) {
          paymentStatus = paymentMethod === PaymentMethod.SSLCOMMERZ ? PaymentStatus.PAID : PaymentStatus.PENDING;
          orderStatus = rand() < 0.5 ? OrderStatus.CONFIRMED : OrderStatus.PROCESSING;
        } else {
          paymentStatus = PaymentStatus.PAID;
          orderStatus = OrderStatus.DELIVERED;
        }
      }

      const itemTarget = 1 + Math.floor(rand() * 3);
      const saleItems: {
        medicineId: string;
        batchId: string;
        unitMode: "PIECE" | "STRIP";
        piecesDeducted: number;
        quantity: number;
        unitPrice: number;
        costPrice: number;
        subtotal: number;
      }[] = [];

      for (let k = 0; k < itemTarget; k++) {
        const med = medicines[Math.floor(rand() * medicines.length)];
        const batches = activeBatchesByMed.get(med.id) ?? [];
        const pps = med.piecesPerStrip;
        const unitMode = pps > 1 && rand() < 0.35 ? "PIECE" : med.unitType;
        const unitPcs = unitMode === "STRIP" ? pps : 1;
        const batch = batches.find((b) => b.quantity >= unitPcs);
        if (!batch) continue;

        const maxUnits = Math.floor(batch.quantity / unitPcs);
        const takeUnits = Math.min(1 + Math.floor(rand() * 3), maxUnits);
        const piecesDeducted = takeUnits * unitPcs;
        if (orderStatus !== OrderStatus.CANCELLED) {
          batch.quantity -= piecesDeducted;
        }
        const unitPrice = unitMode === "STRIP" ? batch.sellingPrice : Number((batch.sellingPrice / pps).toFixed(2));
        const costPrice = unitMode === "STRIP" ? batch.purchasePrice : Number((batch.purchasePrice / pps).toFixed(2));
        saleItems.push({
          medicineId: med.id,
          batchId: batch.id,
          unitMode,
          piecesDeducted,
          quantity: takeUnits,
          unitPrice,
          costPrice,
          subtotal: Number((takeUnits * unitPrice).toFixed(2)),
        });
      }

      if (saleItems.length === 0) continue;
      const subtotal = saleItems.reduce((sum, it) => sum + it.subtotal, 0);
      const discount = isPos && rand() < 0.2 ? Number((subtotal * 0.05).toFixed(2)) : 0;
      const totalAmount = Number((subtotal - discount).toFixed(2));
      const invDate = saleDate.toISOString().slice(0, 10).replace(/-/g, "");
      const invoiceNo = `${isPos ? "INV" : "ORD"}-${invDate}-${String(saleSeq).padStart(4, "0")}`;
      const tranId = paymentMethod === PaymentMethod.SSLCOMMERZ ? `TXN-${invDate}-${String(saleSeq).padStart(4, "0")}` : null;

      const createdSale = await prisma.sale.create({
        data: {
          invoiceNo,
          source,
          customerId: !isPos || rand() < 0.4 ? customer.id : null,
          customerName: !isPos || rand() < 0.4 ? customer.name : "Walk-in Customer",
          customerPhone: !isPos ? customer.phone : null,
          customerEmail: !isPos ? customer.email : null,
          shippingAddress: !isPos ? customer.address : null,
          subtotal,
          discount,
          tax: 0,
          totalAmount,
          paymentMethod,
          paymentStatus,
          orderStatus,
          transactionId: tranId,
          processedById: isPos ? staff.id : null,
          createdAt: saleDate,
          items: { create: saleItems },
        },
      });

      if (tranId) {
        await prisma.paymentLog.create({
          data: {
            saleId: createdSale.id,
            tranId,
            valId: paymentStatus === PaymentStatus.PAID ? `VAL-${saleSeq}` : null,
            amount: totalAmount,
            status: paymentStatus === PaymentStatus.PAID ? "VALIDATED" : "FAILED",
            rawPayload: { tran_id: tranId, amount: totalAmount, status: paymentStatus },
            createdAt: saleDate,
          },
        });
      }
    }
  }

  // Persist remaining batch quantities after 180-day sales
  for (const batches of activeBatchesByMed.values()) {
    for (const b of batches) {
      await prisma.medicineBatch.update({
        where: { id: b.id },
        data: { quantity: Math.max(0, b.quantity) },
      });
    }
  }

  // 6. Expenses (78+ across 6 months)
  const expenseRows: {
    title: string;
    category: string;
    amount: number;
    expenseDate: Date;
    note: string;
    recordedById: string;
    createdAt: Date;
  }[] = [];

  for (let m = 0; m < 6; m++) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - m, 5);
    const monthlyFixed = [
      { title: "Pharmacy Shop Rent", category: "Rent", amount: 35000 },
      { title: "Staff Monthly Salaries", category: "Salaries", amount: 52000 },
      { title: "Electricity & Utilities", category: "Utilities", amount: 6800 + Math.floor(rand() * 1500) },
      { title: "Internet & POS Software", category: "Utilities", amount: 2500 },
    ];
    for (const f of monthlyFixed) {
      expenseRows.push({
        ...f,
        expenseDate: monthDate,
        createdAt: monthDate,
        note: "Monthly recurring operational cost",
        recordedById: admin.id,
      });
    }

    const adHocTemplates = [
      { title: "Packaging Bags & Labels", category: "Logistics", amount: 1800 },
      { title: "Delivery Rider Fuel", category: "Logistics", amount: 2400 },
      { title: "Cold-Chain Fridge Maintenance", category: "Maintenance", amount: 3200 },
      { title: "Store Cleaning & Sanitization", category: "Maintenance", amount: 1500 },
      { title: "Thermal Receipt Paper Rolls", category: "Other", amount: 950 },
    ];
    for (let k = 0; k < 11; k++) {
      const tpl = adHocTemplates[k % adHocTemplates.length];
      const dt = addDays(monthDate, 1 + k * 2);
      if (dt <= now) {
        expenseRows.push({
          title: tpl.title,
          category: tpl.category,
          amount: tpl.amount + Math.floor(rand() * 400),
          expenseDate: dt,
          createdAt: dt,
          note: "Operational expense",
          recordedById: staff1.id,
        });
      }
    }
  }

  await prisma.expense.createMany({ data: expenseRows });

  // 7. Verification Summary
  const [
    userCount,
    catCount,
    supCount,
    medCount,
    batchCount,
    purCount,
    saleCount,
    saleItemCount,
    payLogCount,
    expCount,
    saleRange,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.category.count(),
    prisma.supplier.count(),
    prisma.medicine.count(),
    prisma.medicineBatch.count(),
    prisma.purchase.count(),
    prisma.sale.count(),
    prisma.saleItem.count(),
    prisma.paymentLog.count(),
    prisma.expense.count(),
    prisma.sale.aggregate({ _min: { createdAt: true }, _max: { createdAt: true } }),
  ]);

  console.log("\n=== 6-Month Demo Seed Summary ===");
  console.table({
    User: userCount,
    Category: catCount,
    Supplier: supCount,
    Medicine: medCount,
    MedicineBatch: batchCount,
    Purchase: purCount,
    Sale: saleCount,
    SaleItem: saleItemCount,
    PaymentLog: payLogCount,
    Expense: expCount,
  });
  console.log(
    `Sale Date Range: ${saleRange._min.createdAt?.toISOString()} -> ${saleRange._max.createdAt?.toISOString()}`
  );
}

main()
  .catch((err) => {
    console.error("Demo seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
