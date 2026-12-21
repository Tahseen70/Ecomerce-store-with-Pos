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
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF8F5]/90 backdrop-blur-lg">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-2 px-4 sm:h-20 sm:px-6">
        <Link to="/" className="group shrink-0">
          <ConceptEyewearLogo size={38} />
        </Link>

        {/* Primary Navigation */}
        <nav className="hidden items-center gap-7 text-xs font-bold tracking-wider text-stone-700 uppercase lg:flex">
          <Link
            to="/"
            className="relative py-1 transition hover:text-[#C5A059]"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "eyeglasses")}
            className="transition hover:text-[#C5A059]"
          >
            Glasses
          </button>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "contact-lenses")}
            className="transition hover:text-[#C5A059]"
          >
            Contacts
          </button>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "sunglasses")}
            className="transition hover:text-[#C5A059]"
          >
            Sun Glasses
          </button>
          <button
            type="button"
            onClick={() => navFilter("OPTICAL", "accessories")}
            className="transition hover:text-[#C5A059]"
          >
            Accessories
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenContact}
            className="hidden h-10 items-center gap-1.5 rounded-full border border-[#C5A059] bg-[#C5A059]/10 px-4 text-xs font-bold text-stone-900 transition hover:bg-[#C5A059] hover:text-white sm:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Get in Touch
          </button>

          <Link
            to="/account"
            className="flex h-10 items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 text-xs font-bold text-stone-800 transition hover:border-stone-900"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">
              {isAuthenticated ? customer?.name?.split(" ")[0] : "Account"}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => dispatch(setCartDrawerOpen(true))}
            className="flex h-10 items-center gap-2 rounded-full bg-[#141517] px-4 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#1B4332]"
          >
            <ShoppingCart className="h-4 w-4 text-[#C5A059]" />
            <span>Cart ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white lg:hidden"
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
        <div className="animate-fade-up border-t border-stone-200 bg-white px-6 py-4 lg:hidden">
          <div className="flex flex-col gap-3 text-xs font-bold tracking-wider text-stone-800 uppercase">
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
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenContact();
              }}
              className="text-left text-[#C5A059]"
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
          </Routes>
        </main>
        <Footer storeSettings={storeSettings} />
      </div>
      <CartDrawer />
      <GetInTouchModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        storeSettings={storeSettings}
      />
      <ToastContainer position="bottom-left" />
    </BrowserRouter>
  );
}
