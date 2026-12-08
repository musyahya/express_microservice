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
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

---

## Prasyarat

- [Bun](https://bun.com) v1.3+ (dikembangkan menggunakan Bun v1.4.5)
- Service terkait dalam arsitektur:
  - **API Gateway** (`http://127.0.0.1:3000`) sebagai pintu masuk dan penyedia header `x-user-id`
  - **Todo Service** (`http://127.0.0.1:3002`) sebagai pengirim pemicu notifikasi otomatis saat tugas dibuat

---

## Instalasi & Konfigurasi

1. **Instal dependensi:**
   ```bash
   bun install
   ```

2. **Konfigurasi Environment Variables:**
   Buat file `.env` di root folder `notification-service`:
   ```env
   PORT=3003
   ```

---

## Menjalankan Aplikasi

- **Generate Spesifikasi OpenAPI secara manual:**
  ```bash
  bun run swagger
  ```

- **Mode Development (otomatis generate Swagger & hot-reload):**
  ```bash
  bun run dev
  ```

- **Mode Produksi:**
  ```bash
  bun run start
  ```

- **Pengecekan Tipe & Format Kode:**
  ```bash
  bun check
  bun fmt
  ```

---

## Alur Kerja & Integrasi

1. **Pemicu Otomatis dari Todo Service:** Saat pengguna membuat tugas baru (`POST /api/todos`), **Todo Service** langsung menembakkan permintaan `POST http://127.0.0.1:3003/notifications` dengan menyertakan `x-user-id` milik pengguna.
2. **Penyimpanan ke Database:** **Notification Service** menyimpan pesan notifikasi baru tersebut ke `notification.sqlite` dengan status awal belum dibaca (`is_read = false`).
3. **Akses Klien via Gateway:** Pengguna dapat melihat daftar notifikasi melalui `GET /api/notifications` dan memperbarui status bacanya melalui `PATCH /api/notifications/:id/read` dengan menyertakan `Authorization: Bearer <token>`.