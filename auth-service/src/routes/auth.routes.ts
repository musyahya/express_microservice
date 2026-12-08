import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import db, { type UserRecord } from "../db";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "rahasia_super_aman";

// POST /auth/register
router.post("/register", async (req: Request, res: Response): Promise<void> => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Registrasi pengguna baru'
    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["name", "email", "password"],
            properties: {
              name: { type: "string", example: "Budi Santoso" },
              email: { type: "string", example: "budi@example.com" },
              password: { type: "string", example: "password123" }
            }
          }
        }
      }
    }
  */
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ message: "Name, email, dan password wajib diisi" });
    return;
  }

  const existingUser = db
    .query<UserRecord, [string]>("SELECT * FROM users WHERE email = ?")
    .get(email);

  if (existingUser) {
    res.status(409).json({ message: "Email sudah terdaftar" });
    return;
  }

  const hashedPassword = await Bun.password.hash(password);
  const id = crypto.randomUUID();

  db.run("INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)", [
    id,
    name,
    email,
    hashedPassword,
  ]);

  res.status(201).json({
    message: "Registrasi berhasil",
    user: { id, name, email },
  });
});

// POST /auth/login
router.post("/login", async (req: Request, res: Response): Promise<void> => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Login untuk mendapatkan JWT Token'
    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["email", "password"],
            properties: {
              email: { type: "string", example: "budi@example.com" },
              password: { type: "string", example: "password123" }
            }
          }
        }
      }
    }
  */
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "Email dan password wajib diisi" });
    return;
  }

  const user = db
    .query<UserRecord, [string]>("SELECT * FROM users WHERE email = ?")
    .get(email);

  if (!user) {
    res.status(401).json({ message: "Email atau password salah" });
    return;
  }

  const isValid = await Bun.password.verify(password, user.password);
  if (!isValid) {
    res.status(401).json({ message: "Email atau password salah" });
    return;
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({
    message: "Login berhasil",
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

// GET /auth/me (Cek profil berdasarkan token)
router.get("/me", (req: Request, res: Response): void => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Ambil profil user dari token Bearer'
    #swagger.security = [{ "bearerAuth": [] }]
  */
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ message: "Token tidak ditemukan" });
    return;
  }

  try {
    const token = authHeader.split(" ")[1]!;
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };

    const user = db
      .query<Omit<UserRecord, "password">, [string]>(
        "SELECT id, name, email, created_at FROM users WHERE id = ?"
      )
      .get(decoded.id);

    if (!user) {
      res.status(404).json({ message: "User tidak ditemukan" });
      return;
    }

    res.json({ user });
  } catch {
    res.status(403).json({ message: "Token tidak valid" });
  }
});

export default router;