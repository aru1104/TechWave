import jwt from "jsonwebtoken";
import type { JwtPayload, Role } from "../types/index.js";

export function signAuthToken(id: string, role: Role): string {
  const secret = process.env.JWT_SECRET as string;
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign({ id, role }, secret, { expiresIn } as jwt.SignOptions);
}

export function verifyAuthToken(token: string): JwtPayload {
  const secret = process.env.JWT_SECRET as string;
  return jwt.verify(token, secret) as JwtPayload;
}

export function signEmailToken(id: string): string {
  const secret = process.env.EMAIL_VERIFICATION_SECRET as string;
  const expiresIn = process.env.EMAIL_VERIFICATION_EXPIRES_IN || "1d";
  return jwt.sign({ id }, secret, { expiresIn } as jwt.SignOptions);
}

export function verifyEmailToken(token: string): { id: string } {
  const secret = process.env.EMAIL_VERIFICATION_SECRET as string;
  return jwt.verify(token, secret) as { id: string };
}
