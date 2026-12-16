"use client";

import * as React from "react";
import Image from "next/image";
import { UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ImageDropzoneProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: "medicines" | "categories" | "branding";
  accept?: string;
  hint?: string;
  error?: string;
}

export function ImageDropzone({
  label,
  value,
  onChange,
  folder = "medicines",
  accept = "image/jpeg,image/png,image/webp",
  hint = "Drag & drop an image here, or click to browse (JPG, PNG, WEBP, max 2MB)",
  error,
}: ImageDropzoneProps) {
  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const uploadFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/admin/upload?folder=${folder}`, {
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

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void uploadFile(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-foreground">{label}</label>

      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
          <div className="flex items-center gap-3 min-w-0">
            <Image
              src={value}
              alt={label}
              width={56}
              height={56}
              unoptimized
              className="h-14 w-14 shrink-0 rounded-md border border-border bg-card object-contain"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground">Uploaded to Cloudinary</p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="mt-0.5 text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                {uploading ? "Uploading..." : "Replace image"}
              </button>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange("")}
            aria-label={`Remove ${label}`}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !uploading && inputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !uploading) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-6 text-center transition-colors",
            dragging
              ? "border-primary bg-primary/5"
              : "border-border bg-card hover:border-foreground/40 hover:bg-muted/30",
            uploading && "pointer-events-none opacity-60"
          )}
        >
          <UploadCloud className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
          <p className="text-xs font-medium text-foreground">
            {uploading ? "Uploading to Cloudinary..." : "Drop image here or click to upload"}
          </p>
          <p className="text-[11px] text-muted-foreground">{hint}</p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleFileChange}
        disabled={uploading}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
