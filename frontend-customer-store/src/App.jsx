import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  ShoppingCart,
  User,
  MessageCircle,
  Menu,
  X,
  Moon,
  Sun,
} from "lucide-react";

import store from "./app/store";
import { fetchStoreCatalog, setFilterCriteria } from "./features/catalogSlice";
import { setCartDrawerOpen } from "./features/cartSlice";
import { initStorefrontSocket } from "./services/socketListener";
import CartDrawer from "./components/CartDrawer";
import Footer, { ConceptEyewearLogo } from "./components/Footer";
import GetInTouchModal from "./components/GetInTouchModal";

import Home from "./pages/Home";
import CatalogListing from "./pages/CatalogListing";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import CustomerAccount from "./pages/CustomerAccount";
import TrackOrder from "./pages/TrackOrder";

function Navbar({ onOpenContact, isDark, onToggleTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = useSelector((state) =>
    state.cart.items.reduce((s, i) => s + i.quantity, 0),
  );
  const { isAuthenticated, customer } = useSelector(
    (state) => state.customerAuth,
  );

  const navFilter = (domainType, categorySlug = "ALL") => {
    dispatch(setFilterCriteria({ domainType, categorySlug }));
    setMobileOpen(false);
    navigate("/catalog");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090B10]/95 text-white shadow-lg shadow-black/20 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:h-[72px] sm:gap-5 sm:px-6">
        <Link to="/" className="group shrink-0">
          <ConceptEyewearLogo size={38} light compact />
        </Link>

        {/* Primary Navigation */}
        <nav className="hidden items-center gap-1 text-[11px] font-semibold tracking-wider text-stone-300 uppercase lg:flex xl:gap-1.5">
          <Link
            to="/"
            className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 uppercase transition hover:bg-white/5 hover:text-[#00D4FF]"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "eyeglasses")}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 uppercase transition hover:bg-white/5 hover:text-[#00D4FF]"
          >
            Glasses
          </button>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "contact-lenses")}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 uppercase transition hover:bg-white/5 hover:text-[#00D4FF]"
          >
            Contacts
          </button>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "sunglasses")}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 uppercase transition hover:bg-white/5 hover:text-[#00D4FF]"
          >
            Sun Glasses
          </button>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "accessories")}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 uppercase transition hover:bg-white/5 hover:text-[#00D4FF]"
          >
            Accessories
          </button>
          <Link
            to="/track-order"
            className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-cyan-300/90 uppercase transition hover:bg-cyan-500/10 hover:text-[#00D4FF]"
          >
            Track Order
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <span className="mr-1 hidden h-5 w-px bg-white/10 lg:block" aria-hidden="true" />
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 transition hover:border-[#00D4FF]/60 hover:bg-white/10 hover:text-[#00D4FF]"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 text-[11px] font-bold text-cyan-200 transition hover:border-[#00D4FF] hover:bg-[#00D4FF] hover:text-slate-950 xl:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
            Get in Touch
          </button>

          <Link
            to="/account"
            className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3 text-[11px] font-bold text-white transition hover:border-[#00D4FF]/60 hover:bg-white/10 sm:px-3.5"
          >
            <User className="h-3.5 w-3.5 shrink-0 text-[#00D4FF]" />
            <span className="hidden max-w-[90px] truncate sm:inline">
              {isAuthenticated ? customer?.name?.split(" ")[0] : "Account"}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => dispatch(setCartDrawerOpen(true))}
            className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] px-3 text-[11px] font-bold text-white shadow-md shadow-cyan-500/20 transition hover:opacity-95 sm:px-3.5"
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">Cart ({cartCount})</span>
            <span className="sm:hidden">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-[#00D4FF]/60 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0D1017] px-6 py-4 lg:hidden">
          <div className="flex flex-col gap-3 text-xs font-bold tracking-wider text-stone-200 uppercase">
            <Link to="/" onClick={() => setMobileOpen(false)}>
              Home
            </Link>
            <button
              type="button"
              onClick={() => navFilter("OPTICAL", "eyeglasses")}
              className="text-left"
            >
              Glasses
            </button>
            <button
              type="button"
              onClick={() => navFilter("OPTICAL", "contact-lenses")}
              className="text-left"
            >
              Contacts
            </button>
            <button
              type="button"
              onClick={() => navFilter("OPTICAL", "sunglasses")}
              className="text-left"
            >
              Sun Glasses
            </button>
            <button
              type="button"
              onClick={() => navFilter("OPTICAL", "accessories")}
              className="text-left"
            >
              Accessories
            </button>
            <Link
              to="/track-order"
              onClick={() => setMobileOpen(false)}
              className="text-[#00D4FF]"
            >
              Track Order
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenContact();
              }}
              className="text-left text-[#C084FC]"
            >
              Get in Touch
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const [contactOpen, setContactOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem("customer_theme") === "dark";
    } catch {
      return false;
    }
  });
  const storeSettings = useSelector((state) => state.catalog.storeSettings);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem("customer_theme", isDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    dispatch(fetchStoreCatalog());
    initStorefrontSocket(store);
  }, [dispatch]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar
          onOpenContact={() => setContactOpen(true)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<CatalogListing />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/account" element={<CustomerAccount />} />
            <Route path="/track-order" element={<TrackOrder />} />
          </Routes>
        </main>
        <Footer storeSettings={storeSettings} />
      </div>
      <CartDrawer />
      <a
        href="https://wa.me/923366332221?text=Hi%20Concept%20Eye%20Wear%2C%20I%20would%20like%20assistance%20with%20eyewear%20%26%20eye%20testing."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="fixed right-4 bottom-4 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/35 transition hover:scale-110 hover:bg-[#20bd5a] sm:right-6 sm:bottom-6"
      >
        <svg viewBox="0 0 32 32" className="h-7 w-7 fill-current" aria-hidden="true">
          <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.352.615 4.645 1.784 6.668L2.56 29.333l6.827-1.856a13.28 13.28 0 0 0 6.617 1.756h.005c7.36 0 13.332-5.972 13.332-13.332 0-3.562-1.387-6.912-3.904-9.43a13.24 13.24 0 0 0-9.433-3.804Zm7.768 18.88c-.326.92-1.915 1.76-2.648 1.868-.677.1-1.533.142-2.473-.157-.57-.182-1.302-.424-2.24-.83-3.94-1.7-6.512-5.673-6.709-5.936-.197-.263-1.6-2.128-1.6-4.06 0-1.933 1.012-2.882 1.372-3.275.36-.393.785-.491 1.047-.491.262 0 .524.003.754.014.241.012.565-.092.884.674.326.787 1.11 2.712 1.208 2.909.098.197.163.427.033.688-.131.262-.197.427-.393.656-.197.23-.413.513-.59.688-.196.197-.401.41-.172.804.23.393 1.02 1.682 2.189 2.724 1.504 1.341 2.771 1.757 3.164 1.954.393.196.623.163.852-.098.23-.262.984-1.148 1.246-1.542.263-.393.525-.328.885-.197.361.131 2.295 1.082 2.688 1.279.393.197.656.295.754.459.098.163.098.95-.228 1.87Z" />
        </svg>
      </a>
      <GetInTouchModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        storeSettings={storeSettings}
      />
      <ToastContainer position="bottom-left" theme={isDark ? "dark" : "light"} />
    </BrowserRouter>
  );
}
