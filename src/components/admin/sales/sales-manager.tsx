"use client";

import * as React from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { InvoiceReceiptModal } from "@/components/admin/pos/invoice-receipt-modal";
import { SaleDetailModal } from "@/components/admin/sales/sale-detail-modal";
import { SalesTable } from "@/components/admin/sales/sales-table";
import type { SystemSettingsDTO } from "@/lib/validations/settings";
import type { SaleDTO } from "@/types/sales";

interface SalesManagerProps {
  initialSales: SaleDTO[];
  initialTotalPages: number;
  settings: SystemSettingsDTO;
}

export function SalesManager({ initialSales, initialTotalPages, settings }: SalesManagerProps) {
  const [sales, setSales] = React.useState<SaleDTO[]>(initialSales);
  const [search, setSearch] = React.useState("");
  const [source, setSource] = React.useState("");
  const [paymentStatus, setPaymentStatus] = React.useState("");
  const [orderStatus, setOrderStatus] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(initialTotalPages);
  const [selectedSale, setSelectedSale] = React.useState<SaleDTO | null>(null);
  const [printSale, setPrintSale] = React.useState<SaleDTO | null>(null);

  const loadSales = React.useCallback(
    async (q: string, src: string, pay: string, ord: string, p: number) => {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (src) params.set("source", src);
      if (pay) params.set("paymentStatus", pay);
      if (ord) params.set("orderStatus", ord);
      params.set("page", String(p));
      const res = await fetch(`/api/admin/sales?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { items: SaleDTO[]; totalPages: number };
        setSales(data.items);
        setTotalPages(data.totalPages);
      }
    },
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader title="All Sales & Orders" subtitle="Track POS invoices and online customer orders." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          value={search}
          onChange={(val) => { setSearch(val); setPage(1); void loadSales(val, source, paymentStatus, orderStatus, 1); }}
          placeholder="Invoice, name, or phone..."
        />
        <Select
          options={[{ label: "All Sources", value: "" }, { label: "POS", value: "POS" }, { label: "Online", value: "ONLINE" }]}
          value={source}
          onChange={(e) => { setSource(e.target.value); setPage(1); void loadSales(search, e.target.value, paymentStatus, orderStatus, 1); }}
        />
        <Select
          options={[{ label: "All Payment Status", value: "" }, { label: "Paid", value: "PAID" }, { label: "Pending", value: "PENDING" }, { label: "Failed", value: "FAILED" }]}
          value={paymentStatus}
          onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); void loadSales(search, source, e.target.value, orderStatus, 1); }}
        />
        <Select
          options={[{ label: "All Order Status", value: "" }, { label: "Pending", value: "PENDING" }, { label: "Confirmed", value: "CONFIRMED" }, { label: "Delivered", value: "DELIVERED" }, { label: "Cancelled", value: "CANCELLED" }]}
          value={orderStatus}
          onChange={(e) => { setOrderStatus(e.target.value); setPage(1); void loadSales(search, source, paymentStatus, e.target.value, 1); }}
        />
      </div>

      <SalesTable sales={sales} onView={setSelectedSale} />
      <Pagination page={page} totalPages={totalPages} onPageChange={(p) => { setPage(p); void loadSales(search, source, paymentStatus, orderStatus, p); }} />

      <SaleDetailModal
        key={selectedSale?.id ?? "none"}
        sale={selectedSale}
        onClose={() => setSelectedSale(null)}
        onUpdated={() => void loadSales(search, source, paymentStatus, orderStatus, page)}
        onPrint={(s) => { setSelectedSale(null); setPrintSale(s); }}
      />
      <InvoiceReceiptModal sale={printSale} settings={settings} onClose={() => setPrintSale(null)} />
    </div>
  );
}
