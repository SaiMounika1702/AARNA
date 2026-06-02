"use client";
import React from "react";
import { TabKey } from "../../page";

type ViewInvoicePageProps = {
  setActiveTab: (tab: TabKey) => void;
  invoiceId: number;
};

export default function ViewInvoicePage({
  setActiveTab,
  invoiceId,
}: ViewInvoicePageProps) {

  const handleDownload = async () => {
    const response = await fetch(`/api/invoices/${invoiceId}/download`);

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `Invoice_${invoiceId}.pdf`;
    a.click();

    window.URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.page}>

      {/* Back Button */}
      <div style={styles.backContainer}>
        <button
          onClick={() => setActiveTab("Invoice")}
          style={styles.backBtn}
        >
          ← Back to Invoices
        </button>
      </div>

      {/* PDF Preview */}
      <div style={styles.previewContainer}>
        <iframe
          src={`/api/invoices/${invoiceId}/preview`}
          width="100%"
          height="100%"
          style={{ border: "none", borderRadius: 8 }}
        />
      </div>

      {/* Download Button */}
      <div style={styles.downloadContainer}>
        <button
          style={styles.downloadBtn}
          onClick={handleDownload}
        >
          ⬇ Download PDF
        </button>
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    padding: 20,
    background: "#f4f6f9",
    minHeight: "100vh",
  },

  backContainer: {
    marginBottom: 15,
  },

  backBtn: {
    background: "#f1f3f5",
    border: "1px solid #ddd",
    padding: "6px 12px",
    borderRadius: 6,
    cursor: "pointer",
  },

  previewContainer: {
    background: "#fff",
    borderRadius: 8,
    height: "75vh",
    overflow: "hidden",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },

  downloadContainer: {
    marginTop: 20,
    textAlign: "center",
  },

  downloadBtn: {
    background: "#6f42c1",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: 6,
    cursor: "pointer",
    fontWeight: 600,
  },
};