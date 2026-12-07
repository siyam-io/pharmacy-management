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
import type { PaginatedResult } from "@/types/pagination";
import type { SaleDTO } from "@/types/sales";

interface SalesManagerProps {
  initialData: PaginatedResult<SaleDTO>;
  settings: SystemSettingsDTO;
}

export function SalesManager({ initialData, settings }: SalesManagerProps) {
  const [data, setData] = React.useState<PaginatedResult<SaleDTO>>(initialData);
  const [search, setSearch] = React.useState("");
  const [source, setSource] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState("");
  const [paymentStatus, setPaymentStatus] = React.useState("");
  const [orderStatus, setOrderStatus] = React.useState("");
  const [selectedSale, setSelectedSale] = React.useState<SaleDTO | null>(null);
  const [printSale, setPrintSale] = React.useState<SaleDTO | null>(null);

  const loadSales = React.useCallback(
    async (q: string, src: string, method: string, pay: string, ord: string, p: number) => {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (src) params.set("source", src);
      if (method) params.set("paymentMethod", method);
      if (pay) params.set("paymentStatus", pay);
      if (ord) params.set("orderStatus", ord);
      params.set("page", String(p));
      params.set("limit", String(initialData.limit));
      const res = await fetch(`/api/admin/sales?${params.toString()}`);
      if (res.ok) setData((await res.json()) as PaginatedResult<SaleDTO>);
    },
    [initialData.limit]
  );

  return (
    <div className="space-y-6">
      <PageHeader title="All Sales & Orders" subtitle="Track POS invoices and online customer orders." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <SearchInput
          value={search}
          onChange={(val) => { setSearch(val); void loadSales(val, source, paymentMethod, paymentStatus, orderStatus, 1); }}
          placeholder="Invoice, customer, phone..."
        />
        <Select
          options={[{ label: "All Sources", value: "" }, { label: "POS", value: "POS" }, { label: "Online", value: "ONLINE" }]}
          value={source}
          onChange={(e) => { setSource(e.target.value); void loadSales(search, e.target.value, paymentMethod, paymentStatus, orderStatus, 1); }}
        />
        <Select
          options={[{ label: "All Methods", value: "" }, { label: "Cash", value: "CASH" }, { label: "COD", value: "COD" }, { label: "SSLCommerz", value: "SSLCOMMERZ" }]}
          value={paymentMethod}
          onChange={(e) => { setPaymentMethod(e.target.value); void loadSales(search, source, e.target.value, paymentStatus, orderStatus, 1); }}
        />
        <Select
          options={[{ label: "All Payments", value: "" }, { label: "Paid", value: "PAID" }, { label: "Pending", value: "PENDING" }, { label: "Failed", value: "FAILED" }]}
          value={paymentStatus}
          onChange={(e) => { setPaymentStatus(e.target.value); void loadSales(search, source, paymentMethod, e.target.value, orderStatus, 1); }}
        />
        <Select
          options={[{ label: "All Orders", value: "" }, { label: "Pending", value: "PENDING" }, { label: "Confirmed", value: "CONFIRMED" }, { label: "Processing", value: "PROCESSING" }, { label: "Delivered", value: "DELIVERED" }, { label: "Cancelled", value: "CANCELLED" }]}
          value={orderStatus}
          onChange={(e) => { setOrderStatus(e.target.value); void loadSales(search, source, paymentMethod, paymentStatus, e.target.value, 1); }}
        />
      </div>

      <SalesTable sales={data.items} onView={setSelectedSale} />
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        limit={data.limit}
        onPageChange={(p) => void loadSales(search, source, paymentMethod, paymentStatus, orderStatus, p)}
      />

      <SaleDetailModal
        key={selectedSale?.id ?? "none"}
        sale={selectedSale}
        onClose={() => setSelectedSale(null)}
        onUpdated={() => void loadSales(search, source, paymentMethod, paymentStatus, orderStatus, data.page)}
        onPrint={(s) => { setSelectedSale(null); setPrintSale(s); }}
      />
      <InvoiceReceiptModal sale={printSale} settings={settings} onClose={() => setPrintSale(null)} />
    </div>
  );
}
