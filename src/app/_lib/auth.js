import { SignJWT, jwtVerify } from "jose";

const SECRET_STRING = process.env.JWT_SECRET || "dev_secret_change_me";
const SECRET = new TextEncoder().encode(SECRET_STRING);
const EXPIRES = "2h"; // human readable handled manually

export async function signToken(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(EXPIRES)
    .sign(SECRET);
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, SECRET, { algorithms: ["HS256"] });
    return payload;
  } catch (e) {
    return null;
  }
}
