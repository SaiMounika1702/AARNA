
"use client";
import React, { useRef, useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import Image from "next/image";

// ✅ Types
type Item = {
  name: string;
  days: number;
  rate: number;
};

type InvoiceData = {
  company: {
    name: string;
    address: string[];
  };
  invoice: {
    number: string;
    date: string;
    period: string;
  };
  client: {
    attn: string;
    name: string;
    address: string;
  };
  items: Item[];
};

// ✅ Multiple Invoices Data
const allInvoices: Record<string, InvoiceData> = {
  "TP/ADT/2520": {
    company: {
      name: "Adroitent, Inc.",
      address: [
        "8th Floor",
        "100 Overlook Center",
        "Princeton, NJ 08540",
        "Phone: 1-609-375-2489",
        "Fax: +1-908-462-6000",
      ],
    },
    invoice: {
      number: "TP/ADT/2520",
      date: "26-03-2026",
      period: "March 2026",
    },
    client: {
      attn: "Jose Stephen",
      name: "TradePending",
      address: "18E. Main Street, Carrboro, NC 27510.",
    },
    items: [
      { name: "Nagendrababu Mallarapu", days: 20, rate: 20 },
      { name: "Shiva", days: 18, rate: 20 },
      { name: "Shivasai", days: 20, rate: 20 },
      { name: "Lubna Shaik", days: 19, rate: 20 },
      { name: "Ratnam Simha", days: 20, rate: 20 },
    ],
  },
  "TP/ADT/2521": {
    company: {
      name: "Adroitent, Inc.",
      address: [
        "8th Floor",
        "100 Overlook Center",
        "Princeton, NJ 08540",
        "Phone: 1-609-375-2489",
        "Fax: +1-908-462-6000",
      ],
    },
    invoice: {
      number: "TP/ADT/2521",
      date: "26-04-2026",
      period: "April 2026",
    },
    client: {
      attn: "Jose Stephen",
      name: "TradePending",
      address: "18E. Main Street, Carrboro, NC 27510.",
    },
    items: [
      { name: "Nagendrababu Mallarapu", days: 22, rate: 20 },
      { name: "Shiva", days: 20, rate: 20 },
      { name: "Lubna Shaik", days: 21, rate: 20 },
    ],
  },
  "WK/ADT/1001": {
    company: {
      name: "Adroitent, Inc.",
      address: [
        "8th Floor",
        "100 Overlook Center",
        "Princeton, NJ 08540",
        "Phone: 1-609-375-2489",
        "Fax: +1-908-462-6000",
      ],
    },
    invoice: {
      number: "WK/ADT/1001",
      date: "26-03-2026",
      period: "March 2026",
    },
    client: {
      attn: "john Smith",
      name: "WK Client",
      address: "500 WK Avenue, New York, NY 10001.",
    },
    items: [
      { name: "Nagendrababu Mallarapu", days: 20, rate: 25 },
      { name: "Shiva", days: 18, rate: 25 },
      { name: "Shivasai", days: 20, rate: 25 },
      { name: "Lubna Shaik", days: 19, rate: 25 },
    ],
  },
};

const Invoice: React.FC = () => {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<string>("TP/ADT/2520");

  const invoiceData = allInvoices[selectedInvoice];

  // ✅ Calculate Total
  const calculateTotal = (): number => {
    return invoiceData.items.reduce((sum, item) => sum + item.days * item.rate, 0);
  };

  // ✅ Print
  const handlePrint = (): void => {
    window.print();
  };

  // ✅ Download PDF
  const handleDownloadPDF = async (): Promise<void> => {
    if (!invoiceRef.current) return;

    const canvas = await html2canvas(invoiceRef.current, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
    pdf.save(`invoice-${selectedInvoice.replace(/\//g, "-")}.pdf`);
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial", backgroundColor: "#f5f6f8", minHeight: "100vh" }}>


      {/* ✅ Invoice Card */}
      <div
        ref={invoiceRef}
        style={{
          maxWidth: "820px",
          margin: "0 auto",
          backgroundColor: "#fff",
          borderRadius: "8px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
          overflow: "hidden",
        }}
      >
        {/* Top Color Bar */}
        <div style={{ height: "6px", backgroundColor: "#007bff" }} />

        {/* ✅ Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            padding: "30px 30px 20px",
            borderBottom: "1px solid #eee",
          }}
        >
          {/* Left: Logo + Address */}
          <div>
           <img
  src="/logo1.png"
  alt="Adroitent Logo"
  style={{
    width: "120px",
    height: "auto",
    objectFit: "contain",
    marginBottom: "10px",
  }}
/>
            <div style={{ fontSize: "13px", color: "#555", lineHeight: "1.6" }}>
              {invoiceData.company.address.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>

          {/* Right: Invoice Info */}
          <div style={{ textAlign: "right" }}>
            <h2 style={{ fontSize: "28px", color: "#007bff", margin: "0 0 12px", letterSpacing: "2px" }}>
              INVOICE
            </h2>
            <table style={{ marginLeft: "auto", fontSize: "13px" }}>
              <tbody>
                <tr>
                  <td style={{ paddingRight: "10px", color: "#888" }}>Invoice No:</td>
                  <td style={{ fontWeight: "bold" }}>{invoiceData.invoice.number}</td>
                </tr>
                <tr>
                  <td style={{ paddingRight: "10px", color: "#888" }}>Date:</td>
                  <td>{invoiceData.invoice.date}</td>
                </tr>
                <tr>
                  <td style={{ paddingRight: "10px", color: "#888" }}>Period:</td>
                  <td>{invoiceData.invoice.period}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ✅ Bill To */}
        <div style={{ padding: "20px 30px", backgroundColor: "#f8f9ff", borderBottom: "1px solid #eee" }}>
          <p style={{ fontSize: "11px", color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "1px" }}>
            Bill To
          </p>
          <p style={{ margin: "2px 0", fontWeight: "bold", fontSize: "15px" }}>
            {invoiceData.client.name}
          </p>
          <p style={{ margin: "2px 0", fontSize: "13px", color: "#555" }}>
            Attn: {invoiceData.client.attn}
          </p>
          <p style={{ margin: "2px 0", fontSize: "13px", color: "#555" }}>
            {invoiceData.client.address}
          </p>
        </div>

        {/* ✅ Table */}
        <div style={{ padding: "20px 30px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#007bff", color: "#fff" }}>
                <th style={thStyle}>Sno</th>
                <th style={{ ...thStyle, textAlign: "left" }}>Description</th>
                <th style={thStyle}>Days</th>
                <th style={thStyle}>Rate/Day</th>
                <th style={thStyle}>Total</th>
              </tr>
            </thead>
            <tbody>
              {invoiceData.items.map((item, index) => {
                const total = item.days * item.rate;
                return (
                  <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "#f4f8ff" : "#fff" }}>
                    <td style={tdStyle}>{index + 1}</td>
                    <td style={{ ...tdStyle, textAlign: "left", fontWeight: "500" }}>
                      {item.name}
                    </td>
                    <td style={tdStyle}>{item.days}</td>
                    <td style={tdStyle}>${item.rate.toFixed(2)}</td>
                    <td style={tdStyle}>${total.toFixed(2)}</td>
                  </tr>
                );
              })}

              {/* Total Row */}
              <tr style={{ backgroundColor: "#e8f0fe" }}>
                <td colSpan={4} style={{ ...tdStyle, textAlign: "right", fontWeight: "bold", fontSize: "14px" }}>
                  TOTAL AMOUNT PAYABLE
                </td>
                <td style={{ ...tdStyle, fontWeight: "bold", fontSize: "15px", color: "#007bff" }}>
                  ${calculateTotal().toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ✅ Footer */}
        <div style={{ padding: "20px 30px", borderTop: "1px solid #eee", textAlign: "center", fontSize: "13px", color: "#666", backgroundColor: "#fafafa" }}>
          <p style={{ margin: "0 0 4px" }}>
            Please make all checks payable to <strong style={{ color: "#007bff" }}>Adroitent, Inc.</strong>
          </p>
          <p style={{ margin: 0, fontSize: "12px", color: "#aaa" }}>
            Thank you for your business!
          </p>
        </div>

        {/* Bottom Color Bar */}
        <div style={{ height: "6px", backgroundColor: "#007bff" }} />
      </div>
    </div>
  );
};

// ✅ Styles
const thStyle: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #ccc",
  textAlign: "center",
  fontSize: "13px",
};

const tdStyle: React.CSSProperties = {
  padding: "9px 12px",
  border: "1px solid #ccc",
  textAlign: "center",
};

const buttonStyle: React.CSSProperties = {
  padding: "10px 24px",
  backgroundColor: "#007bff",
  color: "#fff",
  border: "none",
  cursor: "pointer",
  borderRadius: "5px",
  fontSize: "14px",
  fontWeight: "bold",
};

const dropdownStyle: React.CSSProperties = {
  padding: "8px 12px",
  fontSize: "14px",
  borderRadius: "5px",
  border: "1px solid #ccc",
  cursor: "pointer",
  backgroundColor: "#fff",
};

export default Invoice;