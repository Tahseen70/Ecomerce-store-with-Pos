import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import QRCode from "react-qr-code";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Printer, Download, X, FileText, Receipt } from "lucide-react";
import { setPrintModal } from "../features/posBillingSlice";

export default function ReceiptPrint() {
  const dispatch = useDispatch();
  const printRef = useRef(null);
  const { printModalOpen, lastGeneratedInvoice, printMode } = useSelector(
    (state) => state.posBilling,
  );
  const [exporting, setExporting] = useState(false);

  if (!printModalOpen || !lastGeneratedInvoice) return null;

  const inv = lastGeneratedInvoice;
  const isThermal = printMode === "THERMAL_80MM";

  const handleBrowserPrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!printRef.current) return;
    try {
      setExporting(true);
      const canvas = await html2canvas(printRef.current, {
        scale: 2.5,
        backgroundColor: "#ffffff",
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/png");
      if (isThermal) {
        const pxToMm = (px) => (px * 25.4) / (96 * 2.5);
        const w = 80;
        const h = (pxToMm(canvas.height) * 80) / pxToMm(canvas.width);
        const pdf = new jsPDF({
          orientation: "portrait",
          unit: "mm",
          format: [w, Math.max(h, 100)],
        });
        pdf.addImage(imgData, "PNG", 0, 0, w, h);
        pdf.save(`receipt-${inv.orderNumber}.pdf`);
      } else {
        const pdf = new jsPDF({
          orientation: "portrait",
          unit: "mm",
          format: "a4",
        });
        const pageW = pdf.internal.pageSize.getWidth();
        const imgH = (canvas.height * pageW) / canvas.width;
        pdf.addImage(imgData, "PNG", 0, 0, pageW, imgH);
        pdf.save(`optical-invoice-${inv.orderNumber}.pdf`);
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        {/* Modal Toolbar */}
        <div className="no-print flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                dispatch(
                  setPrintModal({
                    open: true,
                    mode: "THERMAL_80MM",
                    invoice: inv,
                  }),
                )
              }
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                isThermal
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Receipt className="h-4 w-4" />
              80mm Thermal Receipt
            </button>
            <button
              type="button"
              onClick={() =>
                dispatch(
                  setPrintModal({
                    open: true,
                    mode: "A4_OPTICAL",
                    invoice: inv,
                  }),
                )
              }
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                !isThermal
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <FileText className="h-4 w-4" />
              A4 Optical Tax Invoice
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={handleDownloadPdf}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              <Download className="h-4 w-4" />
              {exporting ? "Exporting..." : "Save PDF"}
            </button>
            <button
              type="button"
              onClick={handleBrowserPrint}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <Printer className="h-4 w-4" />
              Print Now
            </button>
            <button
              type="button"
              onClick={() => dispatch(setPrintModal({ open: false }))}
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Preview Canvas */}
        <div className="flex-1 overflow-y-auto bg-slate-950 p-6">
          <div
            id="printable-receipt-area"
            ref={printRef}
            className={`mx-auto bg-white text-slate-950 shadow-xl ${
              isThermal
                ? "w-[80mm] p-4 font-mono text-[11px] leading-snug"
                : "w-full max-w-[210mm] p-10 text-sm"
            }`}
          >
            {isThermal ? (
              /* 80MM THERMAL RECEIPT */
              <div>
                <div className="border-b border-dashed border-slate-400 pb-3 text-center">
                  <h2 className="text-sm font-extrabold tracking-wider">
                    {inv.storeName || "CONCEPT EYE WEAR"}
                  </h2>
                  <p className="text-[10px] text-slate-600">
                    {inv.storeAddress || "420 Madison Ave, New York, NY"}
                  </p>
                  <p className="text-[10px] text-slate-600">
                    Tel: {inv.storePhone || "+1 (212) 555-0194"}
                  </p>
                </div>

                <div className="my-2.5 space-y-0.5 border-b border-dashed border-slate-400 pb-2 text-[10px]">
                  <div className="flex justify-between">
                    <span>Invoice #:</span>
                    <span className="font-bold">{inv.orderNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <span>
                      {new Date(inv.createdAt || Date.now()).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cashier:</span>
                    <span>{inv.cashierName || "POS Staff"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Customer:</span>
                    <span>{inv.customerDetails?.name || "Walk-in"}</span>
                  </div>
                </div>

                <div className="border-b border-dashed border-slate-400 pb-2">
                  <div className="mb-1 flex justify-between font-bold">
                    <span>ITEM</span>
                    <span>AMT</span>
                  </div>
                  {(inv.items || []).map((item, idx) => (
                    <div key={idx} className="mb-1.5">
                      <div className="flex justify-between">
                        <span className="pr-2 font-semibold">
                          {item.qty}x {item.nameSnapshot}
                        </span>
                        <span>
                          ${(Number(item.priceSnapshot) * item.qty).toFixed(2)}
                        </span>
                      </div>
                      {item.note && (
                        <p className="text-[9px] text-slate-600">
                          Note: {item.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="my-2.5 space-y-1 border-b border-dashed border-slate-400 pb-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>${Number(inv.subtotal || 0).toFixed(2)}</span>
                  </div>
                  {Number(inv.discountAmount || 0) > 0 && (
                    <div className="flex justify-between">
                      <span>Discount</span>
                      <span>-${Number(inv.discountAmount).toFixed(2)}</span>
                    </div>
                  )}
                  {Number(inv.taxAmount || 0) > 0 && (
                    <div className="flex justify-between">
                      <span>Tax</span>
                      <span>${Number(inv.taxAmount || 0).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs font-extrabold">
                    <span>TOTAL PAID ({inv.paymentMethod})</span>
                    <span>${Number(inv.grandTotal || 0).toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-3 flex flex-col items-center gap-2 text-center">
                  <QRCode
                    value={`ORDER:${inv.orderNumber}|TOTAL:${inv.grandTotal}`}
                    size={72}
                  />
                  <p className="text-[9px] text-slate-600">
                    Scan to verify order & optical warranty
                  </p>
                  <p className="text-[10px] font-bold">
                    Thank you for visiting Atelier!
                  </p>
                </div>
              </div>
            ) : (
              /* A4 OPTICAL TAX INVOICE */
              <div>
                <div className="flex items-start justify-between border-b-2 border-slate-900 pb-6">
                  <div>
                    <h1 className="text-2xl font-black tracking-tight text-slate-900">
                      CONCEPT EYE WEAR
                    </h1>
                    <p className="mt-1 text-xs text-slate-600">
                      420 Madison Avenue, Suite 100, New York, NY 10017
                    </p>
                    <p className="text-xs text-slate-600">
                      Tax ID: {inv.taxId || "VAT-OPT-88412"} • +1 (212) 555-0194
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded bg-slate-900 px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
                      Official Optical Tax Invoice
                    </span>
                    <p className="mt-2 font-mono text-sm font-bold">
                      #{inv.orderNumber}
                    </p>
                    <p className="text-xs text-slate-600">
                      Issued:{" "}
                      {new Date(inv.createdAt || Date.now()).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="my-6 grid grid-cols-2 gap-6 rounded-lg bg-slate-50 p-4 text-xs">
                  <div>
                    <p className="font-bold text-slate-500 uppercase">Billed To</p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {inv.customerDetails?.name || "Walk-in Customer"}
                    </p>
                    {inv.customerDetails?.email && (
                      <p className="text-slate-600">{inv.customerDetails.email}</p>
                    )}
                    {inv.customerDetails?.phone && (
                      <p className="text-slate-600">{inv.customerDetails.phone}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-500 uppercase">
                      Fulfillment & Payment
                    </p>
                    <p className="mt-1 font-semibold">
                      Served by: {inv.cashierName || "Atelier Optician"}
                    </p>
                    <p className="text-slate-600">
                      Method: {inv.paymentMethod || "CARD"} • Status: PAID
                    </p>
                  </div>
                </div>

                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 border-slate-300 text-slate-600 uppercase">
                      <th className="py-2.5">SKU / Description</th>
                      <th className="py-2.5 text-center">Qty</th>
                      <th className="py-2.5 text-right">Unit Price</th>
                      <th className="py-2.5 text-right">Tax %</th>
                      <th className="py-2.5 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(inv.items || []).map((item, idx) => (
                      <React.Fragment key={idx}>
                        <tr className="border-b border-slate-200">
                          <td className="py-3">
                            <p className="font-bold text-slate-900">
                              {item.nameSnapshot}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              SKU: {item.skuSnapshot}
                              {item.variantColor
                                ? ` • Finish: ${item.variantColor}`
                                : ""}
                            </p>
                          </td>
                          <td className="py-3 text-center font-mono">
                            {item.qty}
                          </td>
                          <td className="py-3 text-right font-mono">
                            ${Number(item.priceSnapshot).toFixed(2)}
                          </td>
                          <td className="py-3 text-right font-mono">
                            {Number(item.taxPercentageSnapshot || 0).toFixed(2)}%
                          </td>
                          <td className="py-3 text-right font-mono font-bold">
                            ${(Number(item.priceSnapshot) * item.qty).toFixed(2)}
                          </td>
                        </tr>
                        {item.prescriptionSnapshot && (
                          <tr className="border-b border-slate-200 bg-sky-50/50">
                            <td colSpan={5} className="px-3 py-2">
                              <p className="mb-1 text-[10px] font-bold text-slate-700 uppercase">
                                Optical Prescription Summary (OD / OS)
                              </p>
                              <div className="grid grid-cols-5 gap-2 font-mono text-[11px]">
                                <span>
                                  OD: SPH {item.prescriptionSnapshot.odSphere} / CYL{" "}
                                  {item.prescriptionSnapshot.odCyl} / AX{" "}
                                  {item.prescriptionSnapshot.odAxis}
                                </span>
                                <span>
                                  OS: SPH {item.prescriptionSnapshot.osSphere} / CYL{" "}
                                  {item.prescriptionSnapshot.osCyl} / AX{" "}
                                  {item.prescriptionSnapshot.osAxis}
                                </span>
                                <span>PD: {item.prescriptionSnapshot.pd} mm</span>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>

                <div className="mt-6 flex items-end justify-between">
                  <div className="max-w-xs text-[11px] text-slate-600">
                    <p className="font-bold text-slate-800">
                      Optical Warranty & Care Terms
                    </p>
                    <p className="mt-1">
                      Includes 12-month frame alignment, complimentary ultrasonic
                      cleaning, and 30-day prescription adaptation guarantee.
                    </p>
                    <div className="mt-3">
                      <QRCode value={`ORDER:${inv.orderNumber}`} size={64} />
                    </div>
                  </div>

                  <div className="w-64 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Subtotal</span>
                      <span className="font-mono font-semibold">
                        ${Number(inv.subtotal || 0).toFixed(2)}
                      </span>
                    </div>
                    {Number(inv.discountAmount || 0) > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount</span>
                        <span className="font-mono">
                          -${Number(inv.discountAmount).toFixed(2)}
                        </span>
                      </div>
                    )}
                    {Number(inv.taxAmount || 0) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-slate-600">Tax Total</span>
                        <span className="font-mono font-semibold">
                          ${Number(inv.taxAmount || 0).toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-base font-black">
                      <span>GRAND TOTAL</span>
                      <span className="font-mono">
                        ${Number(inv.grandTotal || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
