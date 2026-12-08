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
├── package.json
├── tsconfig.json
└── README.md