import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { UserPlus, Shield, Edit3, Trash2, Activity } from "lucide-react";
import {
  fetchStaff,
  createStaffAccount,
  updateStaffRoleAndStatus,
  deleteStaffAccount,
} from "../features/staffAdminSlice";
import RolePermissionsModal from "../components/RolePermissionsModal";

export default function StaffManagement() {
  const dispatch = useDispatch();
  const { staffList, auditLogs, loading } = useSelector(
    (state) => state.staffAdmin,
  );
  const { user: currentUser } = useSelector((state) => state.auth);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  useEffect(() => {
    dispatch(fetchStaff());
  }, [dispatch]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-white">
            <Shield className="h-5 w-5 text-indigo-400" />
            Staff & Role-Based Access Control
          </h1>
          <p className="text-xs text-slate-400">
            Super Admin restricted console for staff accounts, role matrix, and audit logs
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedMember(null);
            setModalOpen(true);
          }}
          className="flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-500"
        >
          <UserPlus className="h-4 w-4" />
          New Staff Account
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/70 text-[11px] font-bold text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Staff Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Login</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading && staffList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Loading staff...
                  </td>
                </tr>
              ) : (
                staffList.map((member) => (
                  <tr key={member._id} className="hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">
                        {member.fullName || member.username}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        @{member.username} • {member.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                          member.role === "SUPER_ADMIN"
                            ? "bg-indigo-500/20 text-indigo-300"
                            : member.role === "MANAGER"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {member.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          member.isActive
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        {member.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-400">
                      {member.lastLoginAt
                        ? new Date(member.lastLoginAt).toLocaleString()
                        : "Never"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMember(member);
                            setModalOpen(true);
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        {String(member._id) !== String(currentUser?._id) && (
                          <button
                            type="button"
                            onClick={async () => {
                              await dispatch(deleteStaffAccount(member._id));
                              toast.info("Staff account deleted");
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>

        {/* Live Audit Log */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <Activity className="h-4 w-4 text-emerald-400" />
            Security & Admin Audit Log
          </h2>
          <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div
                key={log._id}
                className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-300">{log.action}</span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Actor: @{log.actorUsername} • {log.targetType}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {modalOpen && (
        <RolePermissionsModal
          staffMember={selectedMember}
          onClose={() => setModalOpen(false)}
          onSave={async (payload) => {
            if (selectedMember) {
              const res = await dispatch(
                updateStaffRoleAndStatus({
                  id: selectedMember._id,
                  updates: payload,
                }),
              );
              if (updateStaffRoleAndStatus.fulfilled.match(res)) {
                toast.success("Staff updated");
                setModalOpen(false);
                dispatch(fetchStaff());
              } else {
                toast.error(res.payload || "Update failed");
              }
            } else {
              const res = await dispatch(createStaffAccount(payload));
              if (createStaffAccount.fulfilled.match(res)) {
                toast.success("Staff created");
                setModalOpen(false);
                dispatch(fetchStaff());
              } else {
                toast.error(res.payload || "Creation failed");
              }
            }
          }}
        />
      )}
    </div>
  );
}
