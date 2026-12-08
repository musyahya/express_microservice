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
├── .env                      # Konfigurasi port service
├── todo.sqlite               # Database lokal tugas (otomatis dibuat)
├── package.json
├── tsconfig.json
└── README.md