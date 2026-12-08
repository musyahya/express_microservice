# API Gateway

Pintu masuk tunggal (*single entry point*) dan *reverse proxy* untuk arsitektur microservices berbasis **Express.js**, **Bun**, dan **TypeScript**. Service ini bertanggung jawab menangani perutean permintaan ke masing-masing domain service, memvalidasi autentikasi JWT secara terpusat, serta menggabungkan dokumentasi API interaktif menggunakan **Scalar**.

---

## Fitur Utama

- **Reverse Proxy Terpusat:** Meneruskan request dari klien (`/api/*`) ke masing-masing service internal (`auth-service`, `todo-service`, `notification-service`) menggunakan `http-proxy-middleware`.
- **Validasi JWT Terpusat:** Memverifikasi token `Authorization: Bearer <token>` di lapisan gateway melalui middleware `verifyToken`, lalu menyisipkan identitas pengguna ke dalam header internal `x-user-id` sebelum diteruskan ke service tujuan.
- **Dokumentasi API Terpadu (Scalar):** Mengambil spesifikasi OpenAPI (`/openapi.json`) secara *real-time* dari setiap service dan menampilkannya dalam satu antarmuka interaktif di `/docs`.

---

## Arsitektur & Perutean

| Endpoint Gateway | Akses | Target Internal | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET /docs` | Publik | Internal Gateway | Antarmuka dokumentasi Scalar API Reference |
| `GET /docs/*.json` | Publik | `http://127.0.0.1:300x/openapi.json` | Proxy spesifikasi OpenAPI tiap service |
| `/api/auth/*` | Publik | `http://127.0.0.1:3001/auth/*` | Registrasi, login, dan profil pengguna |
| `/api/todos/*` | Terproteksi (JWT) | `http://127.0.0.1:3002/todos/*` | Manajemen daftar tugas (*CRUD*) |
| `/api/notifications/*` | Terproteksi (JWT) | `http://127.0.0.1:3003/notifications/*` | Manajemen notifikasi pengguna |

---

## Struktur Folder

```text
api-gateway/
├── src/
│   ├── middleware/
│   │   └── verifyToken.ts    # Middleware verifikasi JWT & injeksi header x-user-id
│   └── index.ts              # Konfigurasi Express, Scalar, dan proxy routing
├── .env                      # Konfigurasi port, JWT secret, dan URL service
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

---

## Prasyarat

- [Bun](https://bun.com) v1.3+ (dikembangkan menggunakan Bun v1.4.5)
- Service pendukung berjalan di latar belakang:
  - **Auth Service** (`http://127.0.0.1:3001`)
  - **Todo Service** (`http://127.0.0.1:3002`)
  - **Notification Service** (`http://127.0.0.1:3003`)

---

## Instalasi & Konfigurasi

1. **Instal dependensi:**
   ```bash
   bun install
   ```

2. **Konfigurasi Environment Variables:**
   Buat file `.env` di root folder `api-gateway`:
   ```env
   PORT=3000
   JWT_SECRET=rahasia_super_aman

   AUTH_SERVICE_URL=[http://127.0.0.1:3001](http://127.0.0.1:3001)
   TODO_SERVICE_URL=[http://127.0.0.1:3002](http://127.0.0.1:3002)
   NOTIFICATION_SERVICE_URL=[http://127.0.0.1:3003](http://127.0.0.1:3003)
   ```
   > **Catatan:** Nilai `JWT_SECRET` pada `api-gateway` **harus sama persis** dengan yang digunakan pada `auth-service` agar proses verifikasi tanda tangan token berjalan valid.

---

## Menjalankan Aplikasi

- **Mode Development (dengan hot-reload):**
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

## Penggunaan Dokumentasi API (Scalar)

1. Pastikan `api-gateway` dan seluruh microservice terkait sudah berjalan.
2. Buka browser dan akses **`http://localhost:3000/docs`**.
3. Gunakan menu *dropdown* di pojok kiri atas antarmuka Scalar untuk berpindah antar dokumentasi service (**Auth Service**, **Todo Service**, atau **Notification Service**).
4. Untuk menguji endpoint terproteksi, lakukan login terlebih dahulu pada **Auth Service**, salin `token` yang diterima, lalu tempelkan pada kolom **Bearer Token** di bagian *Authentication* pada endpoint tujuan.