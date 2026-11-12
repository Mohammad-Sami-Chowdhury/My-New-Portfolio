
import jwt from "jsonwebtoken";

export function createAdminToken() {
  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be at least 32 characters");
  }

  return jwt.sign(
    {
      role: "admin",
      email: process.env.ADMIN_EMAIL,
    },
    secret,
    {
      expiresIn: "7d",
    }
  );
}

export function verifyAdminToken(token) {
  try {
    const payload = jwt.verify(token, process.env.AUTH_SECRET);

    if (
      payload.role !== "admin" ||
      payload.email !== process.env.ADMIN_EMAIL
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
