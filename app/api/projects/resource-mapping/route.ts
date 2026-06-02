import { NextResponse } from "next/server";
import { getPool } from "@/config/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        { message: "projectId is required" },
        { status: 400 }
      );
    }

    const pool = await getPool();
    const [rows]: any = await pool.execute(
      `SELECT
        MappingId,
        ProjectId,
        LineItemType AS lineItemType,
        ResourceName AS lineItemResourceName,
        StartDate AS startDate,
        EndDate AS endDate,
        PONumber AS poNumber,
        InvoiceIdentifier AS invoiceIdentifier,
        RateType AS rateType,
        Currency AS currency,
        Rate AS rate,
        BillableStatus AS billableStatus
      FROM resource_mapping
      WHERE ProjectId = ?
      ORDER BY MappingId DESC`,
      [projectId]
    );

    return NextResponse.json(rows || []);
  } catch (error) {
    console.error("Error fetching resource mappings:", error);
    return NextResponse.json(
      { error: "Failed to fetch resource mappings" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      projectName,
      lineItemType,
      lineItemResourceName,
      startDate,
      endDate,
      poNumber,
      invoiceIdentifier,
      rateType,
      currency,
      rate,
      billableStatus,
    } = body;

    const normalizedStartDate = startDate || null;
    const normalizedEndDate = endDate || null;
    const normalizedPoNumber = poNumber || null;
    const normalizedInvoiceIdentifier = invoiceIdentifier || null;
    const normalizedRateType = rateType || null;
    const normalizedCurrency = currency || null;
    const normalizedRate = rate === "" || rate === undefined || rate === null ? null : rate;
    const normalizedBillableStatus = billableStatus || "Billable";

    if (!projectName || !lineItemResourceName) {
      return NextResponse.json(
        { message: "Project and Resource Name are required" },
        { status: 400 }
      );
    }

    const pool = await getPool();

    // Insert new resource mapping
    const [result]: any = await pool.execute(
      `INSERT INTO resource_mapping 
      (ProjectId, LineItemType, ResourceName, StartDate, EndDate, PONumber, InvoiceIdentifier, RateType, Currency, Rate, BillableStatus, CreatedDate) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        projectName,
        lineItemType,
        lineItemResourceName,
        normalizedStartDate,
        normalizedEndDate,
        normalizedPoNumber,
        normalizedInvoiceIdentifier,
        normalizedRateType,
        normalizedCurrency,
        normalizedRate,
        normalizedBillableStatus,
      ]
    );

    return NextResponse.json({
      success: true,
      mappingId: result.insertId,
    });
  } catch (error) {
    console.error("Error creating resource mapping:", error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to create resource mapping";

    return NextResponse.json(
      { message: errorMessage },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const mappingId = searchParams.get("mappingId");

    if (!mappingId) {
      return NextResponse.json(
        { message: "mappingId is required" },
        { status: 400 }
      );
    }

    const pool = await getPool();
    const [result]: any = await pool.execute(
      "DELETE FROM resource_mapping WHERE MappingId = ?",
      [mappingId]
    );

    if (!result?.affectedRows) {
      return NextResponse.json(
        { message: "Mapped resource not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Mapped resource deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting resource mapping:", error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to delete resource mapping";

    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}
