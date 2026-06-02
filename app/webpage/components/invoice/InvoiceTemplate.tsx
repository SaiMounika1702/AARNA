"use client";
import { jsPDF } from "jspdf";

interface Resource {
  name: string;
  totalDays: number;
  rate: number;
  totalFee: number;
}

interface InvoiceData {
  invoiceNo: string;
  date: string;
  customerName: string;
  customerAddress: string;
  gstin: string;
  hsnSac: string;
  poNo: string;
  serviceInvoiceFor: string;
  resources: Resource[];
  grandTotal: number;
  amountInWords: string;
  bankDetails: {
    accountNo: string;
    ifsc: string;
    pan: string;
    gstin: string;
    lut: string;
  };
}

// HEADER IMAGE FUNCTION
const addHeaderImage = async (doc: jsPDF) => {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.src = "/invoice/Adroitent_Header.jpg"; // must be in public folder

    img.onload = () => {
      doc.addImage(img, "JPEG", 20, 10, 170, 30);
      resolve();
    };

    img.onerror = () => {
      console.warn("Image not loaded");
      resolve();
    };
  });
};

const generatePDF = async (
  invoiceData: InvoiceData,
  returnBlob = false
): Promise<Blob | void> => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  const margin = 20;
  let y = 20;

  // ADD HEADER IMAGE
  await addHeaderImage(doc);
  y += 35;

  // ===== TITLE =====
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("TAX INVOICE", pageWidth / 2, y, { align: "center" });

  y += 10;

  // ===== OUTER BOX =====
  const boxHeight = 230;
  doc.rect(margin, y, pageWidth - margin * 2, boxHeight);

  // ===== TOP BOX =====
  const topBoxHeight = 55;
  doc.rect(margin, y, pageWidth - margin * 2, topBoxHeight);
  doc.line(pageWidth / 2, y, pageWidth / 2, y + topBoxHeight);

  // ===== LEFT SIDE =====
  let leftX = margin + 5;
  let leftY = y + 8;

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Customer :", leftX, leftY);

  doc.setFont("helvetica", "normal");
  leftY += 6;
  doc.text(invoiceData.customerName, leftX, leftY);

  leftY += 6;
  const addressLines = doc.splitTextToSize(
    invoiceData.customerAddress,
    80
  );
  doc.text(addressLines, leftX, leftY);
  leftY += addressLines.length * 5;

  doc.setFont("helvetica", "bold");
  doc.text("GSTIN :", leftX, leftY);

  doc.setFont("helvetica", "normal");
  doc.text(invoiceData.gstin, leftX + 20, leftY);

  // ===== RIGHT SIDE =====
  let rightX = pageWidth / 2 + 5;
  let rightY = y + 8;

  const row = (label: string, value: string) => {
    doc.setFont("helvetica", "bold");
    doc.text(label, rightX, rightY);

    doc.setFont("helvetica", "normal");
    doc.text(value, rightX + 30, rightY);

    rightY += 6;
  };

  row("Invoice No :", invoiceData.invoiceNo);
  row("Date :", invoiceData.date);
  row("HSN/SAC :", invoiceData.hsnSac);
  row("PO No :", invoiceData.poNo);

  doc.setFont("helvetica", "bold");
  doc.text(
    `Service Invoice for ${invoiceData.serviceInvoiceFor}`,
    rightX,
    rightY
  );

  // ===== TABLE =====
  let tableY = y + topBoxHeight;

  const colWidths = [50, 35, 35, 50];
  const headers = [
    "Name of Resource",
    "Total Days/Hours",
    "Rate ($)",
    "Total Fee ($)",
  ];

  let x = margin;

  headers.forEach((h, i) => {
    doc.rect(x, tableY, colWidths[i], 10);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(h, x + 2, tableY + 7);
    x += colWidths[i];
  });

  tableY += 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  invoiceData.resources.forEach((r) => {
    x = margin;

    const rowData = [
      r.name,
      r.totalDays.toString(),
      r.rate.toFixed(2),
      r.totalFee.toFixed(2),
    ];

    rowData.forEach((cell, i) => {
      doc.rect(x, tableY, colWidths[i], 10);
      doc.text(cell, x + 2, tableY + 7);
      x += colWidths[i];
    });

    tableY += 10;
  });

  // empty rows
  const emptyRows = Math.max(0, 6 - invoiceData.resources.length);
  for (let i = 0; i < emptyRows; i++) {
    x = margin;
    colWidths.forEach((w) => {
      doc.rect(x, tableY, w, 10);
      x += w;
    });
    tableY += 10;
  }

  // ===== TOTAL =====
  doc.setFont("helvetica", "bold");

  doc.rect(margin, tableY, colWidths[0] + colWidths[1] + colWidths[2], 10);
  doc.text(" Total Rs.", margin + 100, tableY + 7);

  doc.rect(
    margin + colWidths[0] + colWidths[1] + colWidths[2],
    tableY,
    colWidths[3],
    10
  );

  doc.text(
    invoiceData.grandTotal.toFixed(2),
    margin + 155,
    tableY + 7
  );

  tableY += 12;

  // ===== WORDS =====
  doc.setFont("helvetica", "bold");
  doc.text("Amount in Words:", margin, tableY);

  doc.setFont("helvetica", "normal");
  doc.text(invoiceData.amountInWords, margin + 45, tableY);

  tableY += 10;

  // ===== FOOTER =====
  doc.setFontSize(10);

  doc.text(
    'Note : Cheque/DD to be issued in favour of "Adroitent ITES Pvt Ltd".',
    margin,
    tableY
  );

  tableY += 6;
  doc.text(`A/C NO : ${invoiceData.bankDetails.accountNo}`, margin, tableY);
  tableY += 6;
  doc.text(`IFSC : ${invoiceData.bankDetails.ifsc}`, margin, tableY);
  tableY += 6;
  doc.text(`PAN : ${invoiceData.bankDetails.pan}`, margin, tableY);
  tableY += 6;
  doc.text(`GSTIN : ${invoiceData.bankDetails.gstin}`, margin, tableY);
  tableY += 6;
  doc.text(`LUT NO : ${invoiceData.bankDetails.lut}`, margin, tableY);

  // ===== SIGNATURE =====
 const addFooterImages = async (doc: jsPDF, tableY: number): Promise<void> => {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = "/invoice/Footer_Image1.png";

    img.onload = () => {
      try {
        doc.addImage(img, "PNG", 140, tableY, 40, 30);
        resolve();
      } catch (error) {
        console.error("Error adding footer image:", error);
        resolve();
      }
    };

    img.onerror = () => {
      console.warn("Footer image not loaded");
      resolve();
    };
  });
};

// In your generatePDF function, replace the signature section with:

doc.setFont("helvetica", "bold");
doc.text("For Adroitent ITES Pvt Ltd", pageWidth - 70, tableY - 10);

// ADD FOOTER IMAGE (stamp/signature)
await addFooterImages(doc, tableY);

doc.setFont("helvetica", "normal");
doc.text("Authorised Signatory", pageWidth - 70, tableY + 30);
  // ===== OUTPUT =====
  if (returnBlob) {
    return doc.output("blob");
  } else {
    doc.save(`Invoice_${invoiceData.invoiceNo || "draft"}.pdf`);
  }
};

export default generatePDF;