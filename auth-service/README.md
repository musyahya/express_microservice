# Auth Service

Layanan autentikasi dan manajemen pengguna (*identity provider*) dalam arsitektur microservices berbasis **Express.js**, **Bun**, **TypeScript**, dan **SQLite**. Service ini bertanggung jawab menangani registrasi akun, verifikasi kredensial, penerbitan token **JWT**, serta mengekspos spesifikasi OpenAPI untuk dokumentasi terpusat di API Gateway.

---

## Fitur Utama

- **Manajemen Akun & Kredensial:** Menangani pendaftaran pengguna baru serta penyimpanan *password* secara aman menggunakan hashing bawaan Bun (`Bun.password.hash` & `Bun.password.verify`).
- **Penerbitan Token JWT:** Menghasilkan token `JWT` berisi identitas pengguna (`id` dan `email`) yang ditandatangani dengan `JWT_SECRET` untuk divalidasi oleh API Gateway.
- **Database Terisolasi (`bun:sqlite`):** Menyimpan data pengguna secara mandiri pada file `auth.sqlite` tanpa ketergantungan lintas database dengan service lain.
- **Auto-Generate Spesifikasi OpenAPI:** Menggunakan `swagger-autogen` untuk menghasilkan file `swagger-output.json` dan mengeksposnya melalui endpoint `GET /openapi.json`.

---

## Daftar Endpoint

| Method | Endpoint Internal | Endpoint via Gateway | Akses | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | `POST /api/auth/register` | Publik | Registrasi pengguna baru |
| `POST` | `/auth/login` | `POST /api/auth/login` | Publik | Autentikasi user & penerbitan token JWT |
| `GET` | `/auth/me` | `GET /api/auth/me` | Bearer JWT | Mengambil profil pengguna dari token aktif |
| `GET` | `/openapi.json` | `GET /docs/auth.json` | Internal | Spesifikasi OpenAPI 3.0 untuk Scalar UI |

---

## Struktur Folder

```text
auth-service/
├── src/
│   ├── routes/
│   │   └── auth.routes.ts    # Endpoint register, login, dan profil (/me)
│   ├── db.ts                 # Koneksi & inisialisasi tabel SQLite (auth.sqlite)
│   ├── swagger.ts            # Konfigurasi generator OpenAPI 3.0
│   ├── swagger-output.json   # Hasil generate spesifikasi OpenAPI
│   └── index.ts              # Entry point Express server
├── .env                      # Konfigurasi port dan JWT secret
├── auth.sqlite               # Database lokal pengguna (otomatis dibuat)
├── package.json
├── tsconfig.json
└── README.md