import { NextResponse } from "next/server";
import { getPool } from "@/config/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const customer = searchParams.get("customer");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const pool = await getPool();

    // ✅ Customers dropdown (JOIN added)
    const [customers]: any = await pool.execute(`
      SELECT 
        c.CustomerName,
        DATE_FORMAT(MIN(ih.StartDate), '%Y-%m-%d') AS StartDate,
        DATE_FORMAT(MAX(ih.ServicePeriod), '%Y-%m-%d') AS ServicePeriod
      FROM invoiceheader ih
      JOIN customer c ON ih.CustomerId = c.CustomerId
      GROUP BY c.CustomerName
      ORDER BY c.CustomerName
    `);

    let query = `
      SELECT 
        ih.InvoiceId,
        c.CustomerName,
        DATE_FORMAT(ih.StartDate, '%Y-%m-%d') as StartDate,
        DATE_FORMAT(ih.ServicePeriod, '%Y-%m-%d') as ServicePeriod,
        ih.InvoiceIdentifier,
        ih.InvoiceNo,
        ih.InvoiceDate
      FROM invoiceheader ih
      JOIN customer c ON ih.CustomerId = c.CustomerId
      WHERE 1=1
    `;

    const values: any[] = [];

    if (customer && customer !== "ALL") {
      query += ` AND c.CustomerName = ?`;
      values.push(customer);
    }

    if (startDate && endDate) {
      query += ` AND ih.StartDate BETWEEN ? AND ?`;
      values.push(startDate, endDate);
    }

    query += ` ORDER BY ih.StartDate DESC`;

    const [invoices]: any = await pool.execute(query, values);

    return NextResponse.json({
      customers,
      invoices,
    });
  } catch (error) {
    console.error("Database Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}