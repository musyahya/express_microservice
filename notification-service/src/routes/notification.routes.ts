import { Router, type Request, type Response } from "express";
import db, { type NotificationRecord } from "../db";

const router = Router();

// GET /notifications (Ambil semua notifikasi milik user)
router.get("/", (req: Request, res: Response): void => {
  /*
    #swagger.tags = ['Notifications']
    #swagger.summary = 'Ambil daftar notifikasi pengguna'
    #swagger.security = [{ "bearerAuth": [] }]
  */
  const userId = req.headers["x-user-id"] as string;
  if (!userId) {
    res.status(401).json({ message: "Header x-user-id tidak ditemukan" });
    return;
  }

  const notifications = db
    .query<NotificationRecord, [string]>(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC"
    )
    .all(userId);

  res.json({
    data: notifications.map((item) => ({
      ...item,
      is_read: Boolean(item.is_read),
    })),
  });
});

// POST /notifications (Buat notifikasi baru — bisa dipanggil dari Scalar maupun Todo Service)
router.post("/", (req: Request, res: Response): void => {
  /*
    #swagger.tags = ['Notifications']
    #swagger.summary = 'Kirim / buat notifikasi baru'
    #swagger.security = [{ "bearerAuth": [] }]
    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: {
              title: {
                type: "string",
                example: "Tugas Baru Dibuat"
              },
              message: {
                type: "string",
                example: "Tugas Belajar Microservices berhasil ditambahkan."
              }
            },
            required: ["title", "message"]
          }
        }
      }
    }
  */
  const userId = (req.headers["x-user-id"] as string) || req.body.user_id;
  if (!userId) {
    res.status(401).json({ message: "User ID tidak ditemukan" });
    return;
  }

  const { title, message } = req.body;
  if (!title || !message) {
    res.status(400).json({ message: "Title dan message wajib diisi" });
    return;
  }

  const id = crypto.randomUUID();
  db.run(
    "INSERT INTO notifications (id, user_id, title, message) VALUES (?, ?, ?, ?)",
    [id, userId, title, message]
  );

  res.status(201).json({
    message: "Notifikasi berhasil dibuat",
    data: { id, user_id: userId, title, message, is_read: false },
  });
});

// PATCH /notifications/:id/read (Tandai notifikasi sudah dibaca)
router.patch("/:id/read", (req: Request<{ id: string }>, res: Response): void => {
  /*
    #swagger.tags = ['Notifications']
    #swagger.summary = 'Tandai satu notifikasi sudah dibaca'
    #swagger.security = [{ "bearerAuth": [] }]
  */
  const userId = req.headers["x-user-id"] as string;
  const { id } = req.params;

  const existing = db
    .query<NotificationRecord, [string, string]>(
      "SELECT * FROM notifications WHERE id = ? AND user_id = ?"
    )
    .get(id, userId);

  if (!existing) {
    res.status(404).json({ message: "Notifikasi tidak ditemukan" });
    return;
  }

  db.run("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?", [id, userId]);

  res.json({ message: "Notifikasi ditandai sudah dibaca" });
});

export default router;