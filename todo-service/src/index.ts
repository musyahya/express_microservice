import express, { type Request, type Response } from "express";
import cors from "cors";
import todoRoutes from "./routes/todo.routes";
import swaggerOutput from "./swagger-output.json";

const app = express();
const PORT = Number(process.env.PORT) || 3002;

app.use(cors());
app.use(express.json());

// Spesifikasi OpenAPI untuk API Gateway
app.get("/openapi.json", (_req: Request, res: Response) => {
  /* #swagger.ignore = true */
  res.json(swaggerOutput);
});

// Routes utama
app.use("/todos", todoRoutes);

app.listen(PORT, () => {
  console.log(`Todo Service berjalan di http://127.0.0.1:${PORT}`);
});