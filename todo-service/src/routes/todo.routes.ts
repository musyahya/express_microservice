import { Router, type Request, type Response } from "express";
import db, { type TodoRecord } from "../db";

const router = Router();

// GET /todos (Ambil semua todo milik user yang sedang login)
router.get("/", (req: Request, res: Response): void => {
  /*
    #swagger.tags = ['Todos']
    #swagger.summary = 'Ambil daftar seluruh tugas milik pengguna'
    #swagger.security = [{ "bearerAuth": [] }]
  */
  const userId = req.headers["x-user-id"] as string;
  if (!userId) {
    res.status(401).json({ message: "Header x-user-id tidak ditemukan" });
    return;
  }

  const todos = db
    .query<TodoRecord, [string]>("SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId);

  res.json({
    data: todos.map((item) => ({
      ...item,
      is_completed: Boolean(item.is_completed),
    })),
  });
});

// POST /todos (Buat todo baru)
router.post("/", (req: Request, res: Response): void => {
  /*
    #swagger.tags = ['Todos']
    #swagger.summary = 'Buat tugas baru'
    #swagger.security = [{ "bearerAuth": [] }]
    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["title"],
            properties: {
              title: { type: "string", example: "Selesaikan Notification Service" },
              description: { type: "string", example: "Integrasikan event saat todo selesai" },
              priority: { type: "string", enum: ["low", "medium", "high"], example: "high" }
            }
          }
        }
      }
    }
  */
  const userId = req.headers["x-user-id"] as string;
  if (!userId) {
    res.status(401).json({ message: "Header x-user-id tidak ditemukan" });
    return;
  }

  const { title, description = null, priority = "medium" } = req.body;
  if (!title) {
    res.status(400).json({ message: "Judul tugas (title) wajib diisi" });
    return;
  }

  const id = crypto.randomUUID();

  db.run(
    "INSERT INTO todos (id, user_id, title, description, priority) VALUES (?, ?, ?, ?, ?)",
    [id, userId, title, description, priority]
  );

  const NOTIFICATION_SERVICE_URL =
  process.env.NOTIFICATION_SERVICE_URL || "http://127.0.0.1:3003";

  // Di dalam router.post("/", ...):
  fetch(`${NOTIFICATION_SERVICE_URL}/notifications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": userId,
    },
    body: JSON.stringify({
      title: "Tugas Baru Dibuat",
      message: `Anda menambahkan tugas baru: "${title}"`,
    }),
  }).catch((err) => {
    console.error("Gagal mengirim notifikasi:", err);
  });

  res.status(201).json({
    message: "Tugas berhasil dibuat",
    data: {
      id,
      user_id: userId,
      title,
      description,
      priority,
      is_completed: false,
    },
  });
});

// PATCH /todos/:id (Update status selesai atau isi tugas)
router.patch("/:id", (req: Request, res: Response): void => {
  /*
    #swagger.tags = ['Todos']
    #swagger.summary = 'Perbarui tugas atau tandai selesai'
    #swagger.security = [{ "bearerAuth": [] }]
    #swagger.requestBody = {
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: {
              title: { type: "string", example: "Update judul tugas" },
              description: { type: "string", example: "Catatan tambahan" },
              priority: { type: "string", enum: ["low", "medium", "high"], example: "low" },
              is_completed: { type: "boolean", example: true }
            }
          }
        }
      }
    }
  */
  const userId = req.headers["x-user-id"] as string;
  const { id } = req.params;

  if (typeof id !== "string") {
    res.status(400).json({ message: "Parameter ID tidak valid" });
    return;
  }

  const existing = db
    .query<TodoRecord, [string, string]>("SELECT * FROM todos WHERE id = ? AND user_id = ?")
    .get(id, userId);

  if (!existing) {
    res.status(404).json({ message: "Tugas tidak ditemukan" });
    return;
  }

  const title = req.body.title ?? existing.title;
  const description = req.body.description !== undefined ? req.body.description : existing.description;
  const priority = req.body.priority ?? existing.priority;
  const isCompleted =
    req.body.is_completed !== undefined ? (req.body.is_completed ? 1 : 0) : existing.is_completed;

  db.run(
    "UPDATE todos SET title = ?, description = ?, priority = ?, is_completed = ? WHERE id = ? AND user_id = ?",
    [title, description, priority, isCompleted, id, userId]
  );

  res.json({
    message: "Tugas berhasil diperbarui",
    data: {
      id,
      user_id: userId,
      title,
      description,
      priority,
      is_completed: Boolean(isCompleted),
    },
  });
});

// DELETE /todos/:id (Hapus todo)
router.delete("/:id", (req: Request, res: Response): void => {
  /*
    #swagger.tags = ['Todos']
    #swagger.summary = 'Hapus tugas'
    #swagger.security = [{ "bearerAuth": [] }]
  */
  const userId = req.headers["x-user-id"] as string;
  const { id } = req.params;

  if (typeof id !== "string") {
    res.status(400).json({ message: "Parameter ID tidak valid" });
    return;
  }

  const existing = db
    .query<TodoRecord, [string, string]>("SELECT * FROM todos WHERE id = ? AND user_id = ?")
    .get(id, userId);

  if (!existing) {
    res.status(404).json({ message: "Tugas tidak ditemukan" });
    return;
  }

  db.run("DELETE FROM todos WHERE id = ? AND user_id = ?", [id, userId]);

  res.json({ message: "Tugas berhasil dihapus" });
});

export default router;