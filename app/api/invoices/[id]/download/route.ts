import React from "react";
import { renderToStream } from "@react-pdf/renderer";
import { InvoicePDF } from "@/app/webpage/components/invoice/invoicepdf";

export async function GET() {
  const invoiceData = {
    invoiceNumber: "TP/ADT/2601",
    invoiceDate: "02/10/2026",
    resources: [
      { name: "Achyut", days: 31, rate: 4500, total: 4500 },
      { name: "Durga", days: 30, rate: 5000, total: 5000 },
    ],
    grandTotal: 9500,
  };

  const element = React.createElement(InvoicePDF, invoiceData) as any;

  const stream = await renderToStream(element);

  return new Response(stream as any, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=Invoice.pdf`,
    },
  });
}
