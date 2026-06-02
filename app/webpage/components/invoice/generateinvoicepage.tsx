"use client";
import React, { useState, useRef, useEffect } from "react";
import { Calendar, User, Folder, ArrowLeft, File } from "lucide-react";
import { TabKey } from "../../page";
import Tradependinginvoice from "./Tradependinginvoice";
import generatePDF from "./InvoiceTemplate";
import { generateInvoicePDF } from "./generateInvoicePDF1";


type Props = {
  setActiveTab: (tab: TabKey) => void;
};

export default function GenerateInvoice({ setActiveTab }: Props) {
  const [client, setClient] = useState("");
  const [project, setProject] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [invoiceData, setInvoiceData] = useState<any>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const firstGroup = ["WK", "LDI", "Tradepending"];
  const secondGroup = ["Hitachi(bangalore)", "Hitachi(hyd)", "Hitachi(pune)"];

  const invoiceRef = useRef<HTMLDivElement>(null);
  const [clients, setClients] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  // ✅ PDF generation for React template (FIRST GROUP)
  useEffect(() => {
    fetch("/api/invoices/filters")
      .then((res) => res.json())
      .then((data) => {
        setClients(data.clients || []);
      })
      .catch((err) => console.error(err));
  }, []);
  useEffect(() => {
    if (!client) {
      setProjects([]);
      return;
    }

    fetch(`/api/invoices/filters?client=${client}`)
      .then((res) => res.json())
      .then((data) => {
        setProjects(data.projects || []);
      })
      .catch((err) => console.error(err));
  }, [client]);

  // ================= GENERATE =================
  const handleGenerate = async () => {
    if (!client || !project || !startDate || !endDate) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await fetch("/api/invoices/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client,
          project,
          startDate,
          endDate,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data?.message || "No data found");
        return;
      }

      // ✅ Set data
      setInvoiceData(data);

      // ⏳ WAIT for DOM render
      setTimeout(async () => {
        if (invoiceRef.current) {
          await generateInvoicePDF(invoiceRef.current, setPdfUrl);
        }
      }, 500);
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };
  // const generatedInvoice = {
  //   invoiceNo: "WK/Marketo/ADT/" + Math.floor(Math.random() * 10000),
  //   date: new Date().toLocaleDateString("en-GB").replace(/\//g, "-"),
  //   client,
  //   project,
  //   startDate,
  //   endDate,
  //   amount: 5000,
  // };

  // // ✅ FIRST GROUP → React Template (Preview + Download)
  // if (firstGroup.includes(client)) {
  //   setInvoiceData(generatedInvoice);
  // }

  // // ✅ SECOND GROUP → jsPDF direct download
  // else if (secondGroup.includes(client)) {
  //     const blob = await generatePDF(
  //       {
  //         invoiceNo: generatedInvoice.invoiceNo,
  //         date: generatedInvoice.date,
  //         customerName: client,
  //         customerAddress: "Hyderabad, India",
  //         gstin: "XXXXX",
  //         hsnSac: "6",
  //         poNo: project,
  //         serviceInvoiceFor: `${startDate} to ${endDate}`,
  //         resources: [
  //           {
  //             name: "John",
  //             totalDays: 30,
  //             rate: 500,
  //             totalFee: 15000,
  //           },
  //         ],
  //         grandTotal: 15000,
  //         amountInWords: "Fifteen Thousand Rupees Only",
  //         bankDetails: {
  //           accountNo: "123456789",
  //           ifsc: "SBIN0001234",
  //           pan: "ABCDE1234F",
  //           gstin: "36ABCDE1234F1Z5",
  //           lut: "LUT123456",
  //         },
  //       },
  //       true, // ✅ VERY IMPORTANT
  //     );

  //     if (blob instanceof Blob) {
  //       const url = URL.createObjectURL(blob);
  //       setPdfUrl(url); // ✅ show preview
  //     }

  //     setInvoiceData(null);
  //   }
  // };

  // ================= DOWNLOAD =================
  const handleDownload = () => {
    if (!pdfUrl) return;

    const a = document.createElement("a");
    a.href = pdfUrl;
    a.download = "Invoice.pdf";
    a.click();
  };

  // ================= TEMPLATE =================
  const getInvoiceComponent = (): React.ComponentType<{ data: any }> | null => {
    if (firstGroup.includes(client)) return Tradependinginvoice;
    return null;
  };

  const SelectedTemplate = getInvoiceComponent();

  // ================= UI =================
  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <button onClick={() => setActiveTab("Invoice")} style={styles.backBtn}>
          <ArrowLeft size={14} />
          Back to Invoices
        </button>
      </div>

      {/* FILTER */}
      <div style={styles.filterBar}>
        <div style={styles.grid}>
          <div>
            <label style={styles.label}>
              <User size={14} /> Client *
            </label>
            <select
              value={client}
              onChange={(e) => {
                setClient(e.target.value);
                setProject(""); // ✅ reset project when client changes
              }}
              style={styles.select}
            >
              <option value="">-- Select Client --</option>
              {clients.map((c) => (
                <option key={c.CustomerId} value={c.CustomerName}>
                  {c.CustomerName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={styles.label}>
              <Folder size={14} /> Project *
            </label>
            <select
              value={project}
              onChange={(e) => setProject(e.target.value)}
              style={styles.select}
            >
              <option value="">-- Select Project --</option>
              {projects.map((p, i) => (
                <option key={i} value={p.ProjectName}>
                  {p.ProjectName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={styles.label}>
              <Calendar size={14} /> Start Date *
            </label>
            <input
              type="date"
              style={styles.input}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div>
            <label style={styles.label}>
              <Calendar size={14} /> End Date *
            </label>
            <input
              type="date"
              style={styles.input}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div style={styles.generateWrapper}>
            <button style={styles.generateBtn} onClick={handleGenerate}>
              <File size={14} />
              Generate
            </button>
          </div>
        </div>
      </div>

      {/* PREVIEW */}
      <div style={styles.previewBox}>
        <div style={styles.previewHeader}>Invoice Preview</div>

        <div style={styles.previewContent}>
          {!pdfUrl ? (
            <>
              <File size={60} color="#b5b5b5" />
              <p>Select details and click Generate</p>
            </>
          ) : (
            <iframe src={pdfUrl} width="100%" height="600px" />
          )}
        </div>
      </div>

      {/* DOWNLOAD */}
      {pdfUrl && (
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <button style={styles.downloadBtn} onClick={handleDownload}>
            ⬇ Download PDF
          </button>
        </div>
      )}

      {/* HIDDEN TEMPLATE */}
      {invoiceData && SelectedTemplate && (
        <div style={{ position: "absolute", left: "-9999px" }}>
          <div ref={invoiceRef}>
            <SelectedTemplate data={invoiceData} />
          </div>
        </div>
      )}
    </div>
  );
}

// ================= STYLES =================
// const styles: any = {
//   page: { background: "#f5f6f8", minHeight: "100vh", padding: 20 },
//   header: { marginBottom: 20 },
//   backBtn: { background: "orange", padding: "6px 12px", borderRadius: 6 },
//   filterBar: { background: "#5b7cfa", padding: 20, borderRadius: 8 },
//   grid: { display: "flex", gap: 20, flexWrap: "wrap" },
//   label: { color: "#fff", fontSize: 2 },
//   select: { padding: 8, borderRadius: 6 },
//   input: { padding: 8, borderRadius: 6 },
//   generateBtn: { background: "#fff", padding: 8, borderRadius: 6 },
//   generateWrapper: { display: "flex", alignItems: "end" },
//   previewBox: { background: "#fff", padding: 10, marginTop: 20 },
//   previewHeader: { fontWeight: 600 },
//   previewContent: { padding: 20, textAlign: "center" },
//   downloadBtn: { background: "#6f42c1", color: "#fff", padding: 10 },
// };

const styles: any = {
  page: { background: "#f5f6f8", minHeight: "100vh", padding: 20 },
  header: { marginBottom: 20 },
  backBtn: {
    background: "orange",
    padding: "8px 14px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    display: "flex",
    alignItems: "center",
    gap: 6,
    color: "#fff",
  },
  filterBar: { background: "#5b7cfa", padding: 20, borderRadius: 8 },
  grid: { display: "flex", gap: 20, flexWrap: "wrap", alignItems: "flex-end" },
  label: {
    color: "#fff",
    fontSize: 14,
    display: "flex",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  select: {
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ddd",
    fontSize: 14,
    minWidth: 180,
  },
  input: {
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ddd",
    fontSize: 14,
    minWidth: 180,
  },
  generateBtn: {
    background: "#fff",
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontWeight: 600,
  },
  generateWrapper: { display: "flex", alignItems: "flex-end" },
  previewBox: {
    background: "#fff",
    padding: 20,
    marginTop: 20,
    borderRadius: 8,
  },
  previewHeader: { fontWeight: 600, fontSize: 18, marginBottom: 15 },
  previewContent: {
    padding: 20,
    textAlign: "center" as const,
    minHeight: 400,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
  },
  downloadBtn: {
    background: "#6f42c1",
    color: "#fff",
    padding: "10px 20px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600,
  },
};
