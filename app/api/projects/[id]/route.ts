import { NextResponse } from "next/server";
import { getPool } from "@/config/db";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const projectId = params.id;
    const body = await req.json();

    const {
      customerId,
      projectName,
      purchaseOrderNumber,
      projectHead,
      projectHeadAddress,
      isActive,
    } = body;

    // ✅ Validation
    if (!projectId || !projectName) {
      return NextResponse.json(
        { message: "ProjectId and ProjectName are required" },
        { status: 400 }
      );
    }

    const pool = await getPool();

    // ✅ Update project
    const [result]: any = await pool.execute(
      `
      UPDATE projects 
      SET 
        ProjectName = ?,
        PONumber = ?,
        ProjectHead = ?,
        ProjectHead_Address = ?,
        IsActive = ?
      WHERE ProjectId = ?
      `,
      [
        projectName,
        purchaseOrderNumber || null,
        projectHead || null,
        projectHeadAddress || null,
        isActive ? 1 : 0,
        projectId,
      ]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      projectId: projectId,
      message: "Project updated successfully",
    });
  } catch (error: any) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { message: error.message || "Failed to update project" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const projectId = params.id;
    const pool = await getPool();

    // ✅ Fetch single project
    const [project]: any = await pool.execute(
      `
      SELECT 
        ProjectId,
        CustomerId,
        ProjectName,
        PONumber,
        ProjectHead,
        ProjectHead_Address,
        IsActive
      FROM projects
      WHERE ProjectId = ?
      `,
      [projectId]
    );

    if (project.length === 0) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(project[0]);
  } catch (error) {
    console.error("Error fetching project:", error);
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}
