import { NextResponse } from "next/server";
import { dbConnection } from "@/app/_lib/dbconnection";
import { userModel } from "@/app/_lib/models/user";
import bcrypt from "bcrypt";
import { signToken } from "@/app/_lib/auth";

export async function POST(req) {
  try {
    dbConnection();
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ success: false, message: "Email & password required" }, { status: 400 });
    }
    const user = await userModel.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
    }
    const token = await signToken({ uid: user._id, email: user.email });
    const res = NextResponse.json({ success: true, message: "Login successful" });
    res.cookies.set("token", token, { httpOnly: true, path: "/", sameSite: "lax", maxAge: 60 * 60 * 2 });
    return res;
  } catch (e) {
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
