import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  LayoutGrid,
  Package,
  BarChart3,
  ShieldCheck,
  LogOut,
  Glasses,
  Settings as SettingsIcon,
  MessageSquareHeart,
  ClipboardList,
  Menu,
  X,
} from "lucide-react";

import Login from "./pages/Login";
import POSScreen from "./pages/POSScreen";
import InventoryCatalog from "./pages/InventoryCatalog";
import SalesReports from "./pages/SalesReports";
import StaffManagement from "./pages/StaffManagement";
import Settings from "./pages/Settings";
import ReviewsModeration from "./pages/ReviewsModeration";
import Orders from "./pages/Orders";
import { logoutUser } from "./features/authSlice";
import { fetchSettings } from "./features/settingsSlice";

function AdminShell({ children }) {
  const dispatch = useDispatch();
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const { user, role } = useSelector((state) => state.auth);
  const { storeName, currencyCode } = useSelector((state) => state.settings);

  React.useEffect(() => {
    dispatch(fetchSettings());
  }, [dispatch]);

  const navItems = [
    { to: "/pos", label: "POS Terminal", icon: LayoutGrid, roles: ["SUPER_ADMIN", "MANAGER", "CASHIER"] },
    { to: "/orders", label: "Website & POS Orders", icon: ClipboardList, roles: ["SUPER_ADMIN", "MANAGER", "CASHIER"] },
    { to: "/inventory", label: "Inventory & Pricing", icon: Package, roles: ["SUPER_ADMIN", "MANAGER", "CASHIER"] },
    { to: "/reports", label: "Sales Reports", icon: BarChart3, roles: ["SUPER_ADMIN", "MANAGER"] },
    { to: "/reviews", label: "Customer Reviews", icon: MessageSquareHeart, roles: ["SUPER_ADMIN", "MANAGER"] },
    { to: "/settings", label: "Store & Currency", icon: SettingsIcon, roles: ["SUPER_ADMIN", "MANAGER"] },
    { to: "/staff", label: "Staff & RBAC", icon: ShieldCheck, roles: ["SUPER_ADMIN"] },
  ].filter((item) => item.roles.includes(role));

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/logo.jpg"
            alt="Concept Eye Wear"
            className="h-9 w-9 rounded-xl border border-cyan-500/40 object-cover shadow-md shadow-cyan-500/20"
          />
          <div>
            <p className="text-sm font-extrabold tracking-tight text-white">
              {storeName || "Concept Eye Wear"}
            </p>
            <p className="text-[10px] font-semibold text-cyan-400">
              {role} • {currencyCode}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 hover:border-indigo-500"
        >
          {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Responsive Left Rail / Mobile Drawer */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between border-r border-slate-800 bg-slate-900 p-4 transition-transform duration-200 lg:static lg:w-60 lg:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="mb-6 flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/logo.jpg"
                alt="Concept Eye Wear"
                className="h-10 w-10 rounded-xl border border-cyan-500/40 object-cover shadow-lg shadow-cyan-500/20"
              />
              <div>
                <p className="text-sm font-extrabold tracking-tight text-white">
                  {storeName || "Concept Eye Wear"}
                </p>
                <p className="text-[10px] font-semibold text-cyan-400">
                  {role} • {currencyCode}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileNavOpen(false)}
                  className={({ isActive }) =>
                    `flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <div className="mb-3 px-2">
            <p className="truncate text-xs font-bold text-white">
              {user?.fullName || user?.username}
            </p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(logoutUser())}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 text-xs font-bold text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto p-3 sm:p-4 lg:p-5">
        {children}
      </main>
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, role } = useSelector((state) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/pos" replace />;
  }
  return <AdminShell>{children}</AdminShell>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/pos"
          element={
            <ProtectedRoute>
              <POSScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <InventoryCatalog />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={["SUPER_ADMIN", "MANAGER"]}>
              <SalesReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reviews"
          element={
            <ProtectedRoute allowedRoles={["SUPER_ADMIN", "MANAGER"]}>
              <ReviewsModeration />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={["SUPER_ADMIN", "MANAGER"]}>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
              <StaffManagement />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/pos" replace />} />
      </Routes>
      <ToastContainer theme="dark" position="bottom-right" />
    </BrowserRouter>
  );
}
