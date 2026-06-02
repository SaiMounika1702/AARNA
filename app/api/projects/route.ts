import { NextResponse } from "next/server";
import { getPool } from "@/config/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const customerId = searchParams.get("customerId");

    const pool = await getPool();

    // ✅ Fetch clients
    if (type === "clients") {
      const [clients]: any = await pool.execute(`
        SELECT DISTINCT 
          CustomerId,
          CustomerName
        FROM customer
        ORDER BY CustomerName
      `);

      return NextResponse.json(clients);
    }

    // ✅ Fetch projects for selected client
    if (type === "projects" && customerId) {
      const [projects]: any = await pool.execute(
        `
        SELECT 
          ProjectId,
          ProjectName,
          PONumber,
          ProjectHead,
          ProjectHead_Address,
          IsActive
        FROM projects
        WHERE CustomerId = ?
        ORDER BY ProjectName
      `,
        [customerId]
      );

      return NextResponse.json(projects);
    }

    return NextResponse.json([]);
  } catch (error) {
    console.error("Error fetching projects data:", error);
    return NextResponse.json(
      { error: "Failed to fetch data" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      customerId,
      projectName,
      PONumber,
      projectHead,
      projectHeadAddress,
      isActive,
    } = body;

    // ✅ Validation
    if (!customerId || !projectName) {
      return NextResponse.json(
        { message: "CustomerId and ProjectName are required" },
        { status: 400 }
      );
    }

    const pool = await getPool();

    // ✅ Insert project
    const [result]: any = await pool.execute(
      `
      INSERT INTO projects 
      (CustomerId, ProjectName, PONumber, ProjectHead, ProjectHead_Address, IsActive, CreatedDate) 
      VALUES (?, ?, ?, ?, ?, ?, NOW())
      `,
      [
        customerId,
        projectName,
        PONumber || null,
        projectHead || null,
        projectHeadAddress || null,
        isActive ? 1 : 0,
      ]
    );

    return NextResponse.json({
      success: true,
      projectId: result.insertId,
      message: "Project created successfully",
    });
  } catch (error: any) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { message: error.message || "Failed to create project" },
      { status: 500 }
    );
  }
}