import { NextResponse } from "next/server";
import { verifyToken } from "@/app/_lib/auth";
import { dbConnection } from "@/app/_lib/dbconnection";
import { userModel } from "@/app/_lib/models/user";

export async function GET(req) {
  try {
    dbConnection();
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ success: false, message: "Unauthenticated" }, { status: 401 });
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Invalid token" }, { status: 401 });
    const user = await userModel.findById(decoded.uid, { password: 0 }).lean();
    if (!user) return NextResponse.json({ success: false, message: "User missing" }, { status: 404 });
    return NextResponse.json({ success: true, data: user });
  } catch (e) {
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
