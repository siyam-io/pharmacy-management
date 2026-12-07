"use client";

import * as React from "react";
import { BookOpen, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import type { HealthArticle } from "@/data/storefront/articles";

interface HealthBlogGridProps {
  articles: HealthArticle[];
}

const CATEGORIES: Array<"All" | HealthArticle["category"]> = [
  "All",
  "Medication Safety",
  "Immunity",
  "Heart Health",
  "Wellness",
];

export function HealthBlogGrid({ articles }: HealthBlogGridProps) {
  const [selectedCat, setSelectedCat] = React.useState<"All" | HealthArticle["category"]>("All");
  const [reading, setReading] = React.useState<HealthArticle | null>(null);

  const visible =
    selectedCat === "All"
      ? articles
      : articles.filter((a) => a.category === selectedCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={selectedCat === cat ? "primary" : "outline"}
            onClick={() => setSelectedCat(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {visible.map((article) => (
          <Card key={article.id} className="flex flex-col justify-between">
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="info">{article.category}</Badge>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" /> {article.readTime}
                </span>
              </div>
              <CardTitle className="text-lg">{article.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{article.excerpt}</p>
              <Button variant="outline" size="sm" onClick={() => setReading(article)}>
                <BookOpen className="h-4 w-4" /> Read Guide
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={Boolean(reading)}
        onClose={() => setReading(null)}
        title={reading?.title ?? ""}
        description={reading ? `${reading.category} • ${reading.readTime}` : undefined}
        className="max-w-2xl"
      >
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          {reading?.content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </Modal>
    </div>
  );
}
