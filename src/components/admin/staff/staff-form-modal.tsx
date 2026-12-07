"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import {
  staffCreateSchema,
  staffUpdateSchema,
  type StaffCreateInput,
  type StaffUpdateInput,
} from "@/lib/validations/auth";
import type { SafeUser } from "@/types/auth";

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingMember: SafeUser | null;
  onSaved: () => void;
}

const ROLE_OPTIONS = [
  { label: "Admin", value: "ADMIN" },
  { label: "Pharmacist", value: "PHARMACIST" },
  { label: "Staff", value: "STAFF" },
];

const getDefaults = (member: SafeUser | null): StaffCreateInput | StaffUpdateInput =>
  member
    ? {
        name: member.name,
        phone: member.phone ?? "",
        address: member.address ?? "",
        role: member.role === "CUSTOMER" ? "STAFF" : member.role,
        isActive: member.isActive,
        password: "",
      }
    : { name: "", email: "", phone: "", address: "", password: "", role: "STAFF", isActive: true };

export function StaffFormModal({ isOpen, onClose, editingMember, onSaved }: StaffFormModalProps) {
  const isEditing = Boolean(editingMember);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StaffCreateInput | StaffUpdateInput>({
    resolver: zodResolver(isEditing ? staffUpdateSchema : staffCreateSchema),
    defaultValues: getDefaults(editingMember),
  });

  React.useEffect(() => {
    reset(getDefaults(editingMember));
  }, [editingMember, reset, isOpen]);

  const onSubmit = async (values: StaffCreateInput | StaffUpdateInput) => {
    const url = editingMember ? `/api/admin/staff/${editingMember.id}` : "/api/admin/staff";
    const res = await fetch(url, {
      method: editingMember ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json()) as { error?: string };

    if (!res.ok) {
      toast.error(data.error ?? "Failed to save staff member");
      return;
    }

    toast.success(editingMember ? "Staff updated" : "Staff created");
    onSaved();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingMember ? "Edit Staff Member" : "Add Staff Member"}
      description="Assign role and access status for pharmacy personnel."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full Name" error={errors.name?.message} {...register("name")} />
        {!isEditing && (
          <Input
            label="Email"
            type="email"
            error={"email" in errors ? errors.email?.message : undefined}
            {...register("email")}
          />
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Role" options={ROLE_OPTIONS} error={errors.role?.message} {...register("role")} />
          <Input label="Phone" error={errors.phone?.message} {...register("phone")} />
        </div>
        <Input label="Address" error={errors.address?.message} {...register("address")} />
        <Input
          label={isEditing ? "New Password (Optional)" : "Password"}
          type="password"
          placeholder={isEditing ? "Leave blank to keep current" : "Min 6 characters"}
          error={errors.password?.message}
          {...register("password")}
        />
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" className="h-4 w-4 rounded border-input accent-primary" {...register("isActive")} />
          Account Active
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isEditing ? "Save Changes" : "Create Staff"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
