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

function Navbar({ onOpenContact }) {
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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090B10]/95 text-white backdrop-blur-lg">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-2 px-4 sm:h-20 sm:px-6">
        <Link to="/" className="group shrink-0">
          <ConceptEyewearLogo size={38} light />
        </Link>

        {/* Primary Navigation */}
        <nav className="hidden items-center gap-6 text-xs font-bold tracking-wider text-stone-300 uppercase lg:flex">
          <Link
            to="/"
            className="relative py-1 transition hover:text-[#00D4FF]"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "eyeglasses")}
            className="transition hover:text-[#00D4FF]"
          >
            Glasses
          </button>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "contact-lenses")}
            className="transition hover:text-[#00D4FF]"
          >
            Contacts
          </button>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "sunglasses")}
            className="transition hover:text-[#00D4FF]"
          >
            Sun Glasses
          </button>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "accessories")}
            className="transition hover:text-[#00D4FF]"
          >
            Accessories
          </button>
          <Link
            to="/track-order"
            className="transition hover:text-[#00D4FF]"
          >
            Track Order
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <a
            href="https://wa.me/923366332221?text=Hi%20Concept%20Eye%20Wear%2C%20I%20would%20like%20assistance%20with%20eyewear%20%26%20eye%20testing."
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-10 items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500 hover:text-slate-950 sm:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Get in Touch
          </a>

          <Link
            to="/account"
            className="flex h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-bold text-white transition hover:border-[#00D4FF] sm:px-4"
          >
            <User className="h-4 w-4 text-[#00D4FF]" />
            <span className="hidden sm:inline">
              {isAuthenticated ? customer?.name?.split(" ")[0] : "Account"}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => dispatch(setCartDrawerOpen(true))}
            className="flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] px-3.5 text-xs font-bold text-white shadow-md shadow-cyan-500/20 transition hover:opacity-95 sm:px-4"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Cart ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white lg:hidden"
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
            <a
              href="https://wa.me/923366332221?text=Hi%20Concept%20Eye%20Wear%2C%20I%20would%20like%20assistance%20with%20eyewear%20%26%20eye%20testing."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-2 text-left text-emerald-400"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Get in Touch (WhatsApp)
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const [contactOpen, setContactOpen] = useState(false);
  const storeSettings = useSelector((state) => state.catalog.storeSettings);

  useEffect(() => {
    dispatch(fetchStoreCatalog());
    initStorefrontSocket(store);
  }, [dispatch]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar onOpenContact={() => setContactOpen(true)} />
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
        aria-label="Get in touch on WhatsApp"
        className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-xs font-bold text-slate-950 shadow-xl shadow-emerald-500/30 transition hover:scale-105 hover:bg-emerald-400 sm:right-6 sm:bottom-6"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp Optician</span>
      </a>
      <GetInTouchModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        storeSettings={storeSettings}
      />
      <ToastContainer position="bottom-left" />
    </BrowserRouter>
  );
}
