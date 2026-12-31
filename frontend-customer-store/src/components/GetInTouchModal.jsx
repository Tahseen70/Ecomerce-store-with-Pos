import React, { useState } from "react";
import { X, Send, Phone, MapPin, CheckCircle2 } from "lucide-react";
import { toast } from "react-toastify";
import CustomSelect from "./CustomSelect";

export default function GetInTouchModal({ open, onClose, storeSettings }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    topic: "Eye Exam & Prescription Consultation",
    message: "",
  });

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    toast.success("Request received! Our Islamabad optician will reach out shortly.");
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="animate-fade-up relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-200 bg-[#F8FAFC] shadow-2xl sm:rounded-[2rem]">
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-4">
          <div>
            <p className="text-[10px] font-bold tracking-widest text-[#06B6D4] uppercase">
              Concept Eyewear Concierge
            </p>
            <h3 className="font-serif-display text-xl font-bold text-[#1E3A8A]">
              Get in Touch With Us
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-10 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
            <p className="font-serif-display mt-3 text-xl font-bold text-[#1C1F26]">
              Thank You!
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Our optician concierge will contact you on WhatsApp or phone shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            <div className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-3.5 text-xs text-stone-600 shadow-xs sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#06B6D4]" />
                <span>{storeSettings?.storePhone || "+92 51 111 234 567"}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#3B82F6]" />
                <span className="truncate">F-7 Markaz, Islamabad</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-11 rounded-xl border border-stone-300 bg-white px-3.5 text-sm focus:border-stone-900 focus:outline-none"
              />
              <input
                required
                placeholder="Phone / WhatsApp (+92...)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-11 rounded-xl border border-stone-300 bg-white px-3.5 text-sm focus:border-stone-900 focus:outline-none"
              />
            </div>

            <CustomSelect
              value={form.topic}
              onChange={(val) => setForm({ ...form, topic: val })}
              ariaLabel="Inquiry topic"
              triggerClassName="h-11 rounded-xl border-slate-300 px-3.5 text-sm font-medium"
              options={[
                {
                  value: "Eye Exam & Prescription Consultation",
                  label: "Eye Exam & Prescription Consultation",
                },
                {
                  value: "Frame Styling Appointment",
                  label: "Frame Styling Appointment",
                },
                {
                  value: "Contact Lens Fitting",
                  label: "Contact Lens Fitting",
                },
                {
                  value: "Order Status & Delivery",
                  label: "Order Status & Delivery",
                },
              ]}
            />

            <textarea
              rows={3}
              required
              placeholder="How can our opticians assist you?"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-xl border border-stone-300 bg-white p-3.5 text-sm focus:border-stone-900 focus:outline-none"
            />

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#090B10] text-xs font-bold tracking-widest text-white uppercase transition hover:bg-[#3B82F6]"
            >
              <Send className="h-4 w-4 text-[#06B6D4]" />
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
