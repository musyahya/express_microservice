import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { Scalar } from "@scalar/express-api-reference";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "rahasia_super_aman";

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || "http://127.0.0.1:3001";
const TODO_SERVICE_URL = process.env.TODO_SERVICE_URL || "http://127.0.0.1:3002";
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || "http://127.0.0.1:3003";

interface AuthTokenPayload extends JwtPayload {
  id?: string;
  userId?: string;
}

app.use(cors());

// ==========================================
// 1. MIDDLEWARE VERIFIKASI JWT TERPUSAT
// ==========================================
const verifyToken = (req: Request, res: Response, next: NextFunction): void => {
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

// ==========================================
// 2. SCALAR API REFERENCE TERPUSAT DI /docs
// ==========================================
const fetchOpenApiSpec = (serviceName: string, serviceUrl: string) => {
  return async (_req: Request, res: Response): Promise<void> => {
    try {
      const response = await fetch(`${serviceUrl}/openapi.json`, {
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) {
        res.status(response.status).json({
          message: `Gagal mengambil spesifikasi OpenAPI dari ${serviceName}`,
        });
        return;
      }

      const spec = await response.json();
      res.json(spec);
    } catch (error) {
      res.status(502).json({
        message: `${serviceName} tidak dapat dijangkau di${serviceUrl}`,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  };
};

// Wajib didefinisikan sebelum app.use("/docs", ...)
app.get("/docs/auth.json", fetchOpenApiSpec("Auth Service", AUTH_SERVICE_URL));
app.get("/docs/todo.json", fetchOpenApiSpec("Todo Service", TODO_SERVICE_URL));
app.get("/docs/notification.json", fetchOpenApiSpec("Notification Service", NOTIFICATION_SERVICE_URL));

app.use(
  "/docs",
  Scalar({
    theme: "purple",
    sources: [
      {
        title: "Auth Service",
        slug: "auth-service",
        url: "/docs/auth.json",
        default: true,
      },
      {
        title: "Todo Service",
        slug: "todo-service",
        url: "/docs/todo.json",
      },
      {
        title: "Notification Service",
        slug: "notification-service",
        url: "/docs/notification.json",
      },
    ],
  })
);

// ==========================================
// 3. ROUTING PROXY KE MASING-MASING SERVICE
// ==========================================

// Rute Publik: Auth Service (/api/auth/register -> http://127.0.0.1:3001/auth/register)
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/auth${path}`,
  })
);

// Rute Terproteksi: Todo Service (/api/todos -> http://127.0.0.1:3002/todos)
app.use(
  "/api/todos",
  verifyToken,
  createProxyMiddleware({
    target: TODO_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/todos${path}`,
  })
);

// Rute Terproteksi: Notification Service (/api/notifications -> http://127.0.0.1:3003/notifications)
app.use(
  "/api/notifications",
  verifyToken,
  createProxyMiddleware({
    target: NOTIFICATION_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/notifications${path}`,
  })
);

app.listen(PORT, () => {
  console.log(`API Gateway berjalan di http://127.0.0.1:${PORT}`);
  console.log(`Dokumentasi Scalar tersedia di http://127.0.0.1:${PORT}/docs`);
});