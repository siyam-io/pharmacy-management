import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { TopMedicineStat } from "@/types/reports";

interface TopMedicinesCardProps {
  medicines: TopMedicineStat[];
}

export function TopMedicinesCard({ medicines }: TopMedicinesCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Top Selling Medicines (This Month)</CardTitle>
      </CardHeader>
      <CardContent>
        {medicines.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No sales recorded yet this month.
          </p>
        ) : (
          <div className="divide-y divide-border rounded-md border border-border">
            {medicines.map((med, idx) => (
              <div
                key={med.medicineId}
                className="flex items-center justify-between px-3.5 py-2.5 text-sm tabular-nums"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-medium text-foreground">{med.name}</p>
                    <p className="text-xs text-muted-foreground">{med.unitsSold} units sold</p>
                  </div>
                </div>
                <span className="font-medium text-foreground">
                  {formatCurrency(med.revenue)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
