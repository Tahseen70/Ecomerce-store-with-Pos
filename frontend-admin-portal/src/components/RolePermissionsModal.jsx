import React, { useState } from "react";
import { X, ShieldCheck } from "lucide-react";
import CustomSelect from "./CustomSelect";

const ROLE_MATRIX = {
  SUPER_ADMIN: [
    "Full POS Terminal Access",
    "Inventory & Bulk Price Overrides",
    "Staff CRUD & Role Assignment",
    "Audit Logs & Account Suspension",
    "Sales & Financial Reports",
  ],
  MANAGER: [
    "Full POS Terminal Access",
    "Inventory & Bulk Price Overrides",
    "Sales & Financial Reports",
  ],
  CASHIER: [
    "POS Terminal & Bill Generation",
    "80mm Thermal & A4 Invoice Printing",
    "Hold / Recall Bills",
  ],
};

export default function RolePermissionsModal({ staffMember, onClose, onSave }) {
  const isEdit = Boolean(staffMember?._id);
  const [form, setForm] = useState({
    username: staffMember?.username || "",
    fullName: staffMember?.fullName || "",
    email: staffMember?.email || "",
    role: staffMember?.role || "CASHIER",
    isActive: staffMember?.isActive ?? true,
    password: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEdit) {
      const updates = {
        role: form.role,
        isActive: form.isActive,
        fullName: form.fullName,
      };
      if (form.password.trim().length >= 6) {
        updates.newPassword = form.password.trim();
      }
      onSave(updates);
    } else {
      onSave(form);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-bold text-white">
            <ShieldCheck className="h-5 w-5 text-indigo-400" />
            {isEdit ? `Manage Staff: ${staffMember.username}` : "Create Staff Account"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          {!isEdit && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Username
                </label>
                <input
                  required
                  value={form.username}
                  onChange={(e) =>
                    setForm({ ...form, username: e.target.value })
                  }
                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Full Name
            </label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Role</label>
              <CustomSelect
                value={form.role}
                onChange={(val) => setForm({ ...form, role: val })}
                ariaLabel="Staff Role"
                searchable={false}
                triggerClassName="h-10 rounded-xl px-3 text-sm"
                options={[
                  { value: "CASHIER", label: "CASHIER" },
                  { value: "MANAGER", label: "MANAGER" },
                  { value: "SUPER_ADMIN", label: "SUPER_ADMIN" },
                ]}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {isEdit ? "Reset Password (optional)" : "Password"}
              </label>
              <input
                type="password"
                required={!isEdit}
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={isEdit ? "Leave blank to keep" : "Min 6 chars"}
                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
              />
            </div>
          </div>

          {isEdit && (
            <label className="flex items-center gap-2 pt-1 text-xs font-semibold text-slate-300">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
              />
              Account Active (uncheck to suspend access)
            </label>
          )}

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <p className="mb-1.5 text-[11px] font-bold tracking-wider text-indigo-300 uppercase">
              Effective Permissions for {form.role}
            </p>
            <ul className="space-y-1 text-xs text-slate-400">
              {(ROLE_MATRIX[form.role] || []).map((perm) => (
                <li key={perm}>• {perm}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
          >
            {isEdit ? "Update Staff" : "Create Staff"}
          </button>
        </div>
      </form>
    </div>
  );
}
