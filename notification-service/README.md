# Notification Service

Layanan manajemen notifikasi aktivitas pengguna dalam arsitektur microservices berbasis **Express.js**, **Bun**, **TypeScript**, dan **SQLite**. Service ini bertugas mencatat notifikasi baru—baik dari pemicu internal layanan lain (seperti pembuatan tugas baru di **Todo Service**) maupun permintaan langsung melalui **API Gateway**—serta mengelola status baca notifikasi setiap pengguna.

---

## Fitur Utama

- **Manajemen Notifikasi Pengguna:** Menyediakan endpoint untuk membaca daftar notifikasi, membuat notifikasi baru, dan menandai notifikasi sebagai sudah dibaca (`is_read`).
- **Penerima Event Antar-Service:** Menerima panggilan internal `POST /notifications` secara asinkron dari **Todo Service** setiap kali pengguna membuat tugas baru, sekaligus mendukung akses publik terproteksi melalui **API Gateway**.
- **Delegasi Autentikasi Gateway:** Membaca identitas pengguna dari header `x-user-id` yang disisipkan oleh **API Gateway** (atau `user_id` pada komunikasi internal antar-service).
- **Database Terisolasi (`bun:sqlite`):** Menyimpan riwayat notifikasi secara mandiri pada file `notification.sqlite`.
- **Auto-Generate Spesifikasi OpenAPI:** Menggunakan `swagger-autogen` untuk menghasilkan file `swagger-output.json` dan mengeksposnya melalui endpoint `GET /openapi.json`.

---

## Daftar Endpoint

| Method | Endpoint Internal | Endpoint via Gateway | Akses | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/notifications` | `GET /api/notifications` | Bearer JWT (`x-user-id`) | Mengambil seluruh daftar notifikasi milik pengguna aktif |
| `POST` | `/notifications` | `POST /api/notifications` | Bearer JWT / Internal | Membuat notifikasi baru untuk pengguna terkait |
| `PATCH` | `/notifications/:id/read` | `PATCH /api/notifications/:id/read` | Bearer JWT (`x-user-id`) | Menandai satu notifikasi sebagai sudah dibaca |
| `GET` | `/openapi.json` | `GET /docs/notification.json` | Internal | Spesifikasi OpenAPI 3.0 untuk Scalar UI |

---

## Struktur Folder

```text
notification-service/
├── src/
│   ├── routes/
│   │   └── notification.routes.ts  # Endpoint baca, buat, & tandai notifikasi dibaca
│   ├── db.ts                       # Koneksi & inisialisasi tabel SQLite (notification.sqlite)
│   ├── swagger.ts                  # Konfigurasi generator OpenAPI 3.0
│   ├── swagger-output.json         # Hasil generate spesifikasi OpenAPI
│   └── index.ts                    # Entry point Express server
├── .env                            # Konfigurasi port service
├── notification.sqlite             # Database lokal notifikasi (otomatis dibuat)
├── package.json
├── tsconfig.json
└── README.md