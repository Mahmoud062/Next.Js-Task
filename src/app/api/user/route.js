import { dbConnection } from "@/app/_lib/dbconnection";
import { userModel } from "@/app/_lib/models/user";
import bcrypt from "bcrypt";

export async function POST(request) {
  try {
    dbConnection();
    const { name, email, password } = await request.json();

    // Basic validation
    if (!name || !email || !password) {
      return new Response(
        JSON.stringify({ success: false, message: "All fields are required" }),
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return new Response(
        JSON.stringify({ success: false, message: "Password must be at least 6 characters" }),
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingEmail = await userModel.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return new Response(
        JSON.stringify({ success: false, message: "Email already exists" }),
        { status: 409 }
      );
    }

    const hashedPass = await bcrypt.hash(password, 10);
    await userModel.create({ name: name.trim(), email: normalizedEmail, password: hashedPass });

    return new Response(
      JSON.stringify({ success: true, message: "Sign up successfully" }),
      { status: 201 }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, message: "Error signing up" }),
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    dbConnection();
    const users = await userModel.find({}, { password: 0 }).lean();
    return new Response(JSON.stringify({ success: true, data: users }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, message: "Error fetching users" }), { status: 500 });
  }
}
