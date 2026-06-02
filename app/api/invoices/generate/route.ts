import { NextResponse } from "next/server";
import { getPool } from "@/config/db";

// ✅ Simple Amount in Words (you can upgrade later)
function numberToWords(num: number): string {
  return `${num.toLocaleString("en-IN")} Rupees Only`;
}

export async function POST(req: Request) {
  try {
    const { startDate, endDate } = await req.json();

    const pool = await getPool();

    // ================= HEADER =================
    const [headers]: any = await pool.execute(
      `
      SELECT 
        ih.InvoiceId,
        ih.InvoiceNo,
        ih.InvoiceDate,
        ih.StartDate,
        ih.ServicePeriod,
        ih.PO_Number,
        ih.CustomerId
      FROM invoiceheader ih
      WHERE DATE(ih.StartDate) BETWEEN ? AND ?
      ORDER BY ih.StartDate DESC
      LIMIT 1
    `,
      [startDate, endDate]
    );

    if (!headers || headers.length === 0) {
      return NextResponse.json(
        { message: "No invoice found for selected dates" },
        { status: 404 }
      );
    }

    const invoice = headers[0];

    // ================= CUSTOMER =================
    let customerName = "Unknown";

    const [cust]: any = await pool.execute(
      `
      SELECT CustomerName 
      FROM customer 
      WHERE CustomerId = ?
    `,
      [invoice.CustomerId]
    );

    if (cust && cust.length > 0) {
      customerName = cust[0].CustomerName;
    }

    // ================= ITEMS =================
    // ⚠️ FIXED COLUMN NAMES HERE
    const [items]: any = await pool.execute(
      `
      SELECT 
        ResourceName,
        NoOfDays AS Days,
        BillingRate AS Rate,
        (NoOfDays * BillingRate) AS Total
      FROM invdetail
      WHERE InvoiceId = ?
    `,
      [invoice.InvoiceId]
    );

    // ================= TOTAL =================
    const grandTotal = (items || []).reduce(
      (sum: number, item: any) => sum + (item.Total || 0),
      0
    );

    // ================= RESPONSE =================
    return NextResponse.json({
      invoiceNo: invoice.InvoiceNo,

      // ✅ formatted date
      date: new Date(invoice.InvoiceDate).toLocaleDateString("en-GB"),

      client: customerName,
      project: invoice.PO_Number,
      startDate: invoice.StartDate,
      endDate: invoice.ServicePeriod,

      // ✅ mapped for templates
      resources: (items || []).map((item: any) => ({
        name: item.ResourceName,
        totalDays: item.Days,
        rate: item.Rate,
        totalFee: item.Total,
      })),

      grandTotal,

      // ✅ words
      amountInWords: numberToWords(grandTotal),
    });

  } catch (error) {
    console.error("API ERROR:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}