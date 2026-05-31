"use client";
import React, { useState } from "react";
import { FaFilePdf } from "react-icons/fa";
import toast from "react-hot-toast";

export function PrintPropertyButton() {
  const [loading, setLoading] = useState(false);

  const handlePrint = async () => {
    const element = document.getElementById("property-details-container") as HTMLElement | null;
    if (!element) {
      window.print();
      return;
    }

    try {
      setLoading(true);
      toast.loading("Generating PDF... this might take a moment", { id: "pdf-toast" });

      if (typeof window !== "undefined") {
        // Load html2canvas-pro (fixes oklch/Tailwind v4 color crash)
        if (!((window as unknown) as Record<string, unknown>).html2canvas) {
           await new Promise((resolve) => {
              const script = document.createElement("script");
              script.src = "https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.0/dist/html2canvas-pro.min.js";
              script.onload = resolve;
              document.body.appendChild(script);
           });
        }
        
        // Load jsPDF
        if (!((window as unknown) as Record<string, unknown>).jspdf) {
           await new Promise((resolve) => {
              const script = document.createElement("script");
              script.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
              script.onload = resolve;
              document.body.appendChild(script);
           });
        }

        // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
        const html2canvas = (((window as unknown) as Record<string, unknown>).html2canvas as Function);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
        const jsPDFModule = ((window as unknown) as Record<string, unknown>).jspdf as unknown as { jsPDF: Function };
        const { jsPDF } = jsPDFModule;

        const canvas = await html2canvas(element, { scale: 2, useCORS: true, allowTaint: true });
        const imgData = canvas.toDataURL('image/jpeg', 0.98);
        
        // A4 page dimensions in mm
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-explicit-any
        const pdf: any = new (jsPDF as unknown as { new(...args: unknown[]): unknown })('p', 'mm', 'a4');
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        const pdfWidth = pdf.internal.pageSize.getWidth();
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        pdf.save('Homescape-Property-Details.pdf');
        
        toast.success("PDF saved perfectly to your Downloads folder!", { id: "pdf-toast", duration: 5000 });
      }
    } catch (e: unknown) {
      console.error("Error generating PDF", e);
      const errorMsg = e instanceof Error ? e.message : "Renderer failed. Try refreshing.";
      toast.error(`PDF Error: ${errorMsg}`, { id: "pdf-toast", duration: 6000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePrint}
      disabled={loading}
      className={`print:hidden flex items-center justify-center gap-2 px-5 py-2.5 bg-gray-900 border border-gray-900 hover:bg-gray-800 text-white font-medium rounded-xl text-sm transition-all shadow-md active:scale-95 w-full sm:w-auto ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
      title="Download Property Details"
    >
      <FaFilePdf size={16} className={loading ? "text-gray-400 animate-pulse" : "text-[#e2a8a8]"} />
      <span>{loading ? 'Exporting...' : 'Export PDF'}</span>
    </button>
  );
}
