import { NextResponse } from "next/server";
import { getPool } from "@/config/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const startDate = searchParams.get("StartDate");
    const endDate = searchParams.get("endDate");

    const pool = await getPool();

    // Base condition
    let whereClause = "";
    let values: any[] = [];

    if (startDate && endDate) {
      whereClause = "WHERE StartDate BETWEEN ? AND ?";
      values = [startDate, endDate];
    }

    // 1️⃣ Total Revenue
    const [totalRevenue]: any = await pool.query(
      `SELECT SUM(TotalAmount) as total FROM invoiceheader ${whereClause}`,
      values
    );

    // 2️⃣ Total Invoices
    const [totalInvoices]: any = await pool.query(
      `SELECT COUNT(*) as count FROM invoiceheader ${whereClause}`,
      values
    );

    // 3️⃣ Active Clients
    const [activeClients]: any = await pool.query(
      `SELECT COUNT(DISTINCT CustomerId) as count FROM invoiceheader ${whereClause}`,
      values
    );

    // 4️⃣ Avg Invoice Value
    const [avgInvoice]: any = await pool.query(
      `SELECT AVG(TotalAmount) as avg FROM invoiceheader ${whereClause}`,
      values
    );

    // 5️⃣ Revenue Over Time (Monthly)
    const [revenueMonthly]: any = await pool.query(
      `
      SELECT 
        DATE_FORMAT(StartDate, '%Y-%m') as month,
        SUM(TotalAmount) as revenue
      FROM invoiceheader
      ${whereClause}
      GROUP BY month
      ORDER BY month ASC
      `,
      values
    );

    // 6️⃣ Revenue by Client
    const [revenueByClient]: any = await pool.query(
      `
      SELECT 
        CustomerName,
        SUM(TotalAmount) as revenue
      FROM invoiceheader
      ${whereClause}
      GROUP BY CustomerName
      ORDER BY revenue DESC
      `,
      values
    );

    return NextResponse.json({
      totalRevenue: totalRevenue[0].total || 0,
      totalInvoices: totalInvoices[0].count || 0,
      activeClients: activeClients[0].count || 0,
      avgInvoice: avgInvoice[0].avg || 0,
      revenueMonthly,
      revenueByClient,
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}