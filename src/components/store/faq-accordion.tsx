"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FaqItem } from "@/data/storefront/faqs";

interface FaqAccordionProps {
  items: FaqItem[];
}

const CATEGORIES: Array<"All" | FaqItem["category"]> = [
  "All",
  "Ordering",
  "Delivery",
  "Payments",
  "Authenticity",
];

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [category, setCategory] = React.useState<"All" | FaqItem["category"]>("All");
  const [openId, setOpenId] = React.useState<string | null>(items[0]?.id ?? null);

  const visible =
    category === "All" ? items : items.filter((i) => i.category === category);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={category === cat ? "primary" : "outline"}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-border bg-card overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-muted/40 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Badge variant="info">{item.category}</Badge>
                  <span className="font-medium text-foreground">{item.question}</span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
