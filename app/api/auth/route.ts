import { NextResponse } from "next/server";
import { getPool } from "@/config/db";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: "Missing credentials" },
        { status: 400 }
      );
    }

    const pool = await getPool();


    const [rows]: any = await pool.query(
      `
      SELECT UserId, UserName, Email, RoleId
      FROM Users
      WHERE Email = ?
        AND Password = ?
        AND IsActive = 1
      `,
      [username, password]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const user = rows[0];

    return NextResponse.json({
      success: true,
      name: user.UserName,
      token: "session-token",
      user: {
        id: user.UserId,
        email: user.Email,
        roleId: user.RoleId,
      },
    });
  } catch (error) {
    console.error("AUTH ROUTE ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
