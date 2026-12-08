# Todo Service

Layanan manajemen daftar tugas (*CRUD*) dalam arsitektur microservices berbasis **Express.js**, **Bun**, **TypeScript**, dan **SQLite**. Service ini mengelola data tugas milik setiap pengguna berdasarkan header internal `x-user-id` yang diteruskan oleh API Gateway, serta mengirimkan pemicu (*event*) notifikasi ke **Notification Service** saat tugas baru dibuat.

---

## Fitur Utama

- **Manajemen Tugas Lengkap (CRUD):** Mendukung pembuatan, pembacaan, pembaruan status/detail, dan penghapusan daftar tugas (`todos`) per pengguna.
- **Delegasi Autentikasi Gateway:** Tidak perlu memverifikasi JWT secara langsung; service cukup membaca header `x-user-id` hasil ekstraksi token dari **API Gateway**.
- **Komunikasi Antar-Service (Event Trigger):** Secara otomatis mengirimkan permintaan `POST` non-blocking ke **Notification Service** (`http://127.0.0.1:3003/notifications`) setiap kali pengguna menambahkan tugas baru.
- **Database Terisolasi (`bun:sqlite`):** Menyimpan seluruh data tugas secara mandiri pada file `todo.sqlite`.
- **Auto-Generate Spesifikasi OpenAPI:** Menggunakan `swagger-autogen` untuk menghasilkan file `swagger-output.json` dan mengeksposnya melalui endpoint `GET /openapi.json`.

---

## Daftar Endpoint

| Method | Endpoint Internal | Endpoint via Gateway | Akses | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/todos` | `GET /api/todos` | Bearer JWT (`x-user-id`) | Mengambil seluruh daftar tugas milik pengguna aktif |
| `POST` | `/todos` | `POST /api/todos` | Bearer JWT (`x-user-id`) | Membuat tugas baru & memicu notifikasi otomatis |
| `PATCH` | `/todos/:id` | `PATCH /api/todos/:id` | Bearer JWT (`x-user-id`) | Memperbarui judul, prioritas, atau status selesai tugas |
| `DELETE` | `/todos/:id` | `DELETE /api/todos/:id` | Bearer JWT (`x-user-id`) | Menghapus tugas berdasarkan ID |
| `GET` | `/openapi.json` | `GET /docs/todo.json` | Internal | Spesifikasi OpenAPI 3.0 untuk Scalar UI |

---

## Struktur Folder

```text
todo-service/
├── src/
│   ├── routes/
│   │   └── todo.routes.ts    # Endpoint CRUD todos & integrasi ke notification-service
│   ├── db.ts                 # Koneksi & inisialisasi tabel SQLite (todo.sqlite)
│   ├── swagger.ts            # Konfigurasi generator OpenAPI 3.0
│   ├── swagger-output.json   # Hasil generate spesifikasi OpenAPI
│   └── index.ts              # Entry point Express server
├── .env                      # Konfigurasi port & URL notification-service
├── todo.sqlite               # Database lokal tugas (otomatis dibuat)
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
  - **Notification Service** (`http://127.0.0.1:3003`) untuk menerima notifikasi pembuatan tugas baru

---

## Instalasi & Konfigurasi

1. **Instal dependensi:**
   ```bash
   bun install
   ```

2. **Konfigurasi Environment Variables:**
   Buat file `.env` di root folder `todo-service`:
   ```env
   PORT=3002
   NOTIFICATION_SERVICE_URL=[http://127.0.0.1:3003](http://127.0.0.1:3003)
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

1. Klien mengirimkan permintaan (misalnya `POST /api/todos`) ke **API Gateway** dengan header `Authorization: Bearer <token>`.
2. **API Gateway** memvalidasi token JWT, menyisipkan `x-user-id` ke header request, lalu meneruskannya ke **Todo Service** (`http://127.0.0.1:3002/todos`).
3. **Todo Service** menyimpan data tugas ke `todo.sqlite` sesuai `user_id` tersebut.
4. Secara asinkron (*non-blocking*), **Todo Service** mengirimkan payload notifikasi ke `POST ${NOTIFICATION_SERVICE_URL}/notifications` agar pengguna langsung menerima pemberitahuan tugas baru.