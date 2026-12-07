"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DailyTrendPoint } from "@/types/reports";

interface SalesTrendChartProps {
  data: DailyTrendPoint[];
}

export function SalesTrendChart({ data }: SalesTrendChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>14-Day Sales & Profit Trend</CardTitle>
        <CardDescription>Daily sales revenue vs net profit and expenses (BDT).</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.5} />
              <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                  borderRadius: "6px",
                  fontSize: "12px",
                }}
              />
              <Area type="monotone" dataKey="sales" name="Sales" stroke="#0f766e" fill="#0f766e" fillOpacity={0.12} strokeWidth={1.75} />
              <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#71717a" fill="#71717a" fillOpacity={0.08} strokeWidth={1.5} />
              <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#dc2626" fill="transparent" strokeWidth={1.25} strokeDasharray="4 4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
