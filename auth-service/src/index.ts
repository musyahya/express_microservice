import express, { type Request, type Response } from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import swaggerOutput from "./swagger-output.json";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

// Spesifikasi OpenAPI untuk diambil oleh API Gateway
app.get("/openapi.json", (_req: Request, res: Response) => {
  /* #swagger.ignore = true */
  res.json(swaggerOutput);
});

// Routes utama
app.use("/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`Auth Service berjalan di http://127.0.0.1:${PORT}`);
});