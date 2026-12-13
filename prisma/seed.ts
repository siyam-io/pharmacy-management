import { PrismaClient, Role, UnitType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function main() {
  console.log("Seeding pharmacy database...");

  // 1. Seed Users (Admin, Staff & Customer)
  const adminPasswordHash = await bcrypt.hash("Admin@123", 12);
  const staffPasswordHash = await bcrypt.hash("Staff@123", 12);
  const customerPasswordHash = await bcrypt.hash("Customer@123", 12);

  await prisma.user.upsert({
    where: { email: "admin@pharma.local" },
    update: {
      name: "Dr. Ayesha Rahman",
      role: Role.ADMIN,
      isActive: true,
    },
    create: {
      name: "Dr. Ayesha Rahman",
      email: "admin@pharma.local",
      phone: "+8801711000001",
      passwordHash: adminPasswordHash,
      address: "House 12, Road 5, Dhanmondi, Dhaka",
      role: Role.ADMIN,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@pharma.local" },
    update: {
      name: "Tariqul Islam",
      role: Role.STAFF,
      isActive: true,
    },
    create: {
      name: "Tariqul Islam",
      email: "staff@pharma.local",
      phone: "+8801711000002",
      passwordHash: staffPasswordHash,
      address: "Sector 7, Uttara, Dhaka",
      role: Role.STAFF,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "customer@pharma.local" },
    update: {
      name: "Nusrat Jahan",
      role: Role.CUSTOMER,
      isActive: true,
    },
    create: {
      name: "Nusrat Jahan",
      email: "customer@pharma.local",
      phone: "+8801711000003",
      passwordHash: customerPasswordHash,
      address: "Road 8, Banani, Dhaka",
      role: Role.CUSTOMER,
      isActive: true,
    },
  });

  // 2. Seed Categories
  const categoryData = [
    {
      name: "Pain Relief",
      slug: "pain-relief",
      description: "Analgesics, antipyretics, and anti-inflammatory medicines.",
    },
    {
      name: "Antibiotics",
      slug: "antibiotics",
      description: "Prescription antibacterial and antimicrobial treatments.",
    },
    {
      name: "Vitamins & Supplements",
      slug: "vitamins-supplements",
      description: "Daily multivitamins, minerals, and immunity boosters.",
    },
    {
      name: "Cardiac Care",
      slug: "cardiac-care",
      description: "Cardiovascular, blood pressure, and cholesterol management.",
    },
  ];

  const categories = new Map<string, string>();
  for (const cat of categoryData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categories.set(cat.slug, saved.id);
  }

  // 3. Seed Suppliers
  const square = await prisma.supplier.upsert({
    where: { name: "Square Pharmaceuticals" },
    update: {
      contactPerson: "Mahmudul Hasan",
      phone: "+88028833047",
      email: "supply@squarepharma.com.bd",
      address: "Square Centre, 48 Mohakhali C/A, Dhaka 1212",
    },
    create: {
      name: "Square Pharmaceuticals",
      contactPerson: "Mahmudul Hasan",
      phone: "+88028833047",
      email: "supply@squarepharma.com.bd",
      address: "Square Centre, 48 Mohakhali C/A, Dhaka 1212",
    },
  });

  const beximco = await prisma.supplier.upsert({
    where: { name: "Beximco Pharma" },
    update: {
      contactPerson: "Nusrat Jahan",
      phone: "+880258611001",
      email: "orders@beximcopharma.com",
      address: "19 Dhanmondi R/A, Road 7, Dhaka 1205",
    },
    create: {
      name: "Beximco Pharma",
      contactPerson: "Nusrat Jahan",
      phone: "+880258611001",
      email: "orders@beximcopharma.com",
      address: "19 Dhanmondi R/A, Road 7, Dhaka 1205",
    },
  });

  // 4. Seed 6 Medicines & Multiple Batches (including expiring <=30 days & low stock)
  const medicinesData = [
    {
      name: "Napa Extend 665mg",
      genericName: "Paracetamol",
      slug: "napa-extend-665mg",
      manufacturer: "Beximco Pharma",
      sku: "MED-NAPA-665",
      description: "Extended-release paracetamol tablets for fever and pain relief.",
      unitType: UnitType.STRIP,
      piecesPerStrip: 10,
      sellingPrice: 20.0,
      lowStockThreshold: 200,
      categoryId: categories.get("pain-relief")!,
      batches: [
        {
          supplierId: beximco.id,
          batchNumber: "BX-NP-2601",
          expiryDate: daysFromNow(18),
          purchasePrice: 14.5,
          initialQuantity: 500,
          quantity: 250,
        },
        {
          supplierId: beximco.id,
          batchNumber: "BX-NP-2608",
          expiryDate: daysFromNow(365),
          purchasePrice: 15.0,
          initialQuantity: 1000,
          quantity: 1000,
        },
      ],
    },
    {
      name: "Ace Plus 500mg",
      genericName: "Paracetamol + Caffeine",
      slug: "ace-plus-500mg",
      manufacturer: "Square Pharmaceuticals",
      sku: "MED-ACE-500P",
      description: "Fast-acting analgesic for headache, migraine, and body ache.",
      unitType: UnitType.STRIP,
      piecesPerStrip: 10,
      sellingPrice: 25.0,
      lowStockThreshold: 200,
      categoryId: categories.get("pain-relief")!,
      batches: [
        {
          supplierId: square.id,
          batchNumber: "SQ-AC-1102",
          expiryDate: daysFromNow(240),
          purchasePrice: 18.0,
          initialQuantity: 800,
          quantity: 650,
        },
      ],
    },
    {
      name: "Zimax 500mg",
      genericName: "Azithromycin",
      slug: "zimax-500mg",
      manufacturer: "Square Pharmaceuticals",
      sku: "MED-ZIM-500",
      description: "Broad-spectrum macrolide antibiotic (6 tablets per strip).",
      unitType: UnitType.STRIP,
      piecesPerStrip: 6,
      sellingPrice: 210.0,
      lowStockThreshold: 90,
      categoryId: categories.get("antibiotics")!,
      batches: [
        {
          supplierId: square.id,
          batchNumber: "SQ-ZM-4401",
          expiryDate: daysFromNow(180),
          purchasePrice: 165.0,
          initialQuantity: 240,
          quantity: 48, // Low stock (< 90 pieces)
        },
      ],
    },
    {
      name: "Moxacil 500mg",
      genericName: "Amoxicillin",
      slug: "moxacil-500mg",
      manufacturer: "Square Pharmaceuticals",
      sku: "MED-MOX-500",
      description: "Penicillin-class antibiotic capsules for bacterial infections.",
      unitType: UnitType.STRIP,
      piecesPerStrip: 10,
      sellingPrice: 68.0,
      lowStockThreshold: 200,
      categoryId: categories.get("antibiotics")!,
      batches: [
        {
          supplierId: square.id,
          batchNumber: "SQ-MX-3301",
          expiryDate: daysFromNow(25), // Expiring within 30 days
          purchasePrice: 50.0,
          initialQuantity: 300,
          quantity: 120,
        },
        {
          supplierId: square.id,
          batchNumber: "SQ-MX-3309",
          expiryDate: daysFromNow(300),
          purchasePrice: 52.0,
          initialQuantity: 600,
          quantity: 600,
        },
      ],
    },
    {
      name: "Ceevit 250mg",
      genericName: "Ascorbic Acid (Vitamin C)",
      slug: "ceevit-250mg",
      manufacturer: "Square Pharmaceuticals",
      sku: "MED-CEV-250",
      description: "Chewable Vitamin C tablets for daily immune support.",
      unitType: UnitType.STRIP,
      piecesPerStrip: 10,
      sellingPrice: 19.0,
      lowStockThreshold: 250,
      categoryId: categories.get("vitamins-supplements")!,
      batches: [
        {
          supplierId: square.id,
          batchNumber: "SQ-CV-5501",
          expiryDate: daysFromNow(420),
          purchasePrice: 13.5,
          initialQuantity: 1200,
          quantity: 1100,
        },
      ],
    },
    {
      name: "Amlocard 5mg",
      genericName: "Amlodipine",
      slug: "amlocard-5mg",
      manufacturer: "Beximco Pharma",
      sku: "MED-AML-005",
      description: "Calcium channel blocker for hypertension and angina management.",
      unitType: UnitType.PIECE,
      piecesPerStrip: 1,
      sellingPrice: 5.5,
      lowStockThreshold: 30,
      categoryId: categories.get("cardiac-care")!,
      batches: [
        {
          supplierId: beximco.id,
          batchNumber: "BX-AM-7701",
          expiryDate: daysFromNow(270),
          purchasePrice: 3.8,
          initialQuantity: 200,
          quantity: 18, // Low stock (< 30 threshold)
        },
      ],
    },
  ];

  for (const med of medicinesData) {
    const { batches, ...medicineFields } = med;

    const savedMedicine = await prisma.medicine.upsert({
      where: { sku: medicineFields.sku },
      update: medicineFields,
      create: medicineFields,
    });

    for (const batch of batches) {
      const existingBatch = await prisma.medicineBatch.findFirst({
        where: {
          medicineId: savedMedicine.id,
          batchNumber: batch.batchNumber,
        },
      });

      if (!existingBatch) {
        await prisma.medicineBatch.create({
          data: {
            medicineId: savedMedicine.id,
            ...batch,
          },
        });
      }
    }
  }

  // 5. Seed Default SystemSetting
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

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
