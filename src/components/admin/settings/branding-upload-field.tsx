"use client";

import * as React from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface BrandingUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  error?: string;
}

export function BrandingUploadField({
  label,
  value,
  onChange,
  error,
}: BrandingUploadFieldProps) {
  const [uploading, setUploading] = React.useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload?folder=branding", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        toast.error(data.error ?? "Upload failed");
        return;
      }
      onChange(data.url);
      toast.success(`${label} uploaded`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-end gap-2">
        <Input
          label={label}
          placeholder="https://res.cloudinary.com/..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          error={error}
        />
        <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-muted">
          <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
          {uploading ? "Uploading..." : "Upload"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon"
            className="hidden"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
        {value && (
          <Button variant="ghost" size="sm" onClick={() => onChange("")} aria-label={`Clear ${label}`}>
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Button>
        )}
      </div>
      {value && (
        <div className="inline-flex items-center gap-2 rounded-md border border-border bg-muted/40 p-1.5">
          <Image src={value} alt={label} width={32} height={32} unoptimized className="h-8 w-8 rounded object-contain" />
          <span className="text-[11px] text-muted-foreground">Preview</span>
        </div>
      )}
    </div>
  );
}
