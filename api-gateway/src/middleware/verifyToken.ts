import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "rahasia_super_aman";

interface AuthTokenPayload extends JwtPayload {
  id?: string;
  userId?: string;
}

export const verifyToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ message: "Token tidak ditemukan" });
    return;
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    res.status(401).json({ message: "Format token tidak valid" });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
    const extractedUserId = decoded.id ?? decoded.userId;

    if (!extractedUserId) {
      res.status(403).json({ message: "Payload token tidak memuat user ID" });
      return;
    }

    req.headers["x-user-id"] = String(extractedUserId);
    next();
  } catch {
    res.status(403).json({ message: "Token tidak valid atau kedaluwarsa" });
  }
};