import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PolicySection } from "@/data/storefront/policies";

interface PolicySectionsProps {
  sections: PolicySection[];
}

export function PolicySections({ sections }: PolicySectionsProps) {
  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <Card key={section.title}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{section.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm leading-relaxed text-muted-foreground">
            {section.body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
