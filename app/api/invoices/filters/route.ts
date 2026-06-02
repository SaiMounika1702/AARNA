import { NextResponse } from "next/server";
import { getPool } from "@/config/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const client = searchParams.get("client");

    const pool = await getPool();

    // ================= CLIENTS =================
    const [clients]: any = await pool.execute(`
      SELECT CustomerId, CustomerName
      FROM customer
      ORDER BY CustomerName
    `);

    let projects: any[] = [];

    // ================= PROJECTS BASED ON CLIENT =================
    if (client) {
      const [proj]: any = await pool.execute(
        `
  SELECT 
    p.ProjectName
  FROM projects p
  WHERE p.CustomerId = (
    SELECT CustomerId 
    FROM customer 
    WHERE TRIM(LOWER(CustomerName)) = TRIM(LOWER(?))
    LIMIT 1
  )
  ORDER BY p.ProjectName
`,
        [client],
      );

      projects = proj;
    }

    return NextResponse.json({
      clients,
      projects,
    });
  } catch (error) {
    console.error("FILTER ERROR:", error);
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}
