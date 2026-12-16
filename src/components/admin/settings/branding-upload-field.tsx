"use client";

import { ImageDropzone } from "@/components/ui/image-dropzone";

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
  return (
    <ImageDropzone
      label={label}
      value={value}
      onChange={onChange}
      folder="branding"
      accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon"
      hint="Drag & drop PNG, JPG, WEBP, SVG or ICO (max 2MB)"
      error={error}
    />
  );
}
