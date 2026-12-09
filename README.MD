# Express Microservices Architecture (Bun + TypeScript)

Implementasi arsitektur **Microservices** menggunakan **Bun**, **Express.js**, **TypeScript**, dan **SQLite (`bun:sqlite`)**. Proyek ini menerapkan pola **API Gateway** sebagai pintu masuk tunggal (*single entry point*), validasi autentikasi **JWT** terpusat, komunikasi antar-service berbasis HTTP, serta dokumentasi API interaktif terpadu menggunakan **Scalar** dan **OpenAPI 3.0**.

---

## Arsitektur Sistem

```text
                       +-----------------------+
                       |    Klien / Browser    |
                       |   (Scalar UI / App)   |
                       +-----------+-----------+
                                   |
                                   | HTTP (Port 3000)
                                   v
+---------------------------------------------------------------------+
|                         API GATEWAY (:3000)                         |
|  - /docs            --> Agregasi Dokumentasi Scalar UI              |
|  - /api/auth/*      --> Reverse Proxy Publik                        |
|  - /api/todos/*     --> Verifikasi JWT -> Sisipkan Header x-user-id |
|  - /api/notif.../*  --> Verifikasi JWT -> Sisipkan Header x-user-id |
+-------+--------------------------+-------------------------+--------+
        |                          |                         |
        v                          v                         v
+---------------+         +----------------+        +-----------------+
| AUTH SERVICE  |         |  TODO SERVICE  |  POST  |  NOTIFICATION   |
|    (:3001)    |         |    (:3002)     |------->| SERVICE (:3003) |
+-------+-------+         +-------+--------+        +--------+--------+
        |                         |                          |
        v                         v                          v
 [ auth.sqlite ]           [ todo.sqlite ]         [ notification.sqlite ]
```

---

## Daftar Layanan (Services)

| Service | Port | Database | Tanggung Jawab Utama | Dokumentasi |
| :--- | :--- | :--- | :--- | :--- |
| **[`api-gateway`](./api-gateway)** | `3000` | - | *Reverse proxy*, validasi JWT terpusat, injeksi `x-user-id`, dan portal Scalar UI (`/docs`) | [README](./api-gateway/README.md) |
| **[`auth-service`](./auth-service)** | `3001` | `auth.sqlite` | Registrasi pengguna, verifikasi login, dan penerbitan token JWT | [README](./auth-service/README.md) |
| **[`todo-service`](./todo-service)** | `3002` | `todo.sqlite` | Manajemen daftar tugas (*CRUD*) dan pemicu notifikasi otomatis | [README](./todo-service/README.md) |
| **[`notification-service`](./notification-service)** | `3003` | `notification.sqlite` | Pencatatan notifikasi aktivitas dan manajemen status baca | [README](./notification-service/README.md) |

---

## Struktur Direktori

```text
coba_express_microservice/
├── api-gateway/              # Reverse proxy, JWT validator, & Scalar UI (:3000)
│   └── Dockerfile
├── auth-service/             # Layanan autentikasi & penerbit JWT (:3001)
│   └── Dockerfile
├── todo-service/             # Layanan manajemen tugas (:3002)
│   └── Dockerfile
├── notification-service/     # Layanan notifikasi pengguna (:3003)
│   └── Dockerfile
├── docker-compose.yml        # Orkestrasi seluruh container microservices
└── README.md                 # Dokumentasi utama arsitektur proyek
```

---

## Prasyarat

- **Jika menjalankan dengan Container (Direkomendasikan):**
  - **[Docker Desktop](https://www.docker.com/products/docker-desktop/)** (sudah termasuk **Docker Engine** dan **Docker Compose**)
  - **Khusus Pengguna Windows:** **WSL 2 (*Windows Subsystem for Linux*)** aktif sebagai *backend* Docker Desktop ([Panduan Instalasi WSL](https://learn.microsoft.com/en-us/windows/wsl/install))
- **Jika menjalankan secara Lokal tanpa Docker:**
  - **[Bun](https://bun.com)** v1.3+

---

## Cara 1: Menjalankan dengan Docker Compose (Direkomendasikan)

Seluruh service telah dilengkapi `Dockerfile` dan dikonfigurasi dalam `docker-compose.yml` sehingga dapat di-build dan dijalankan bersamaan dengan satu perintah.

### 1. Persiapan WSL 2 & Docker Desktop (Khusus Windows)

Docker Desktop di Windows mewajibkan **WSL 2** (WSL 1 tidak didukung). Jika Docker Desktop menampilkan pesan *WSL not installed* atau perintah `docker` belum dikenali di terminal, ikuti langkah berikut:

1. **Cek Status & Versi WSL Saat Ini:**
   Buka **PowerShell** dan jalankan perintah berikut untuk mengecek apakah WSL sudah terpasang serta memastikan versinya adalah **WSL 2**:
   ```powershell
   wsl --version   # Cek nomor versi WSL dan kernel Linux
   wsl --status    # Pastikan tertulis Default Version: 2
   wsl -l -v       # Cek daftar distro Linux beserta versi WSL-nya (1 atau 2)
   ```
   *(Jika masih menggunakan versi 1, ubah default ke versi 2 dengan perintah `wsl --set-default-version 2`.)*

2. **Instal WSL 2 (Jika Belum Terpasang):**
   Buka **PowerShell sebagai Administrator** (*Run as administrator*), lalu jalankan:
   ```powershell
   wsl --install
   ```

3. **Restart Windows:**
   Wajib restart komputer agar instalasi WSL 2 dan fitur virtualisasi aktif sepenuhnya.

4. **Jalankan Docker Desktop:**
   Buka aplikasi **Docker Desktop** dari Start Menu dan tunggu hingga status di pojok kiri bawah menunjukkan **Engine running**.

5. **Verifikasi Docker di Terminal:**
   ```bash
   docker --version
   docker compose version
   ```

### 2. Build Image & Jalankan Seluruh Container

Jalankan perintah berikut di root folder proyek:

```bash
docker compose up --build -d
```

- `--build`: Memaksa Docker membangun ulang image terbaru (termasuk men-generate `swagger-output.json` di tiap service).
- `-d`: Menjalankan seluruh container di latar belakang (*detached mode*).

### 3. Perintah Manajemen Docker Lainnya

- **Build image saja tanpa langsung menjalankan container:**
  ```bash
  docker compose build
  ```

- **Build ulang tanpa menggunakan cache (jika ada perubahan dependensi):**
  ```bash
  docker compose build --no-cache
  ```

- **Memantau log seluruh service secara real-time:**
  ```bash
  docker compose logs -f
  ```

- **Melihat status container yang aktif:**
  ```bash
  docker compose ps
  ```

- **Menghentikan dan menghapus container (data SQLite tetap aman di volume):**
  ```bash
  docker compose down
  ```

- **Menghentikan container sekaligus menghapus volume database SQLite:**
  ```bash
  docker compose down -v
  ```

---

## Cara 2: Menjalankan Secara Lokal (Tanpa Docker)

### 1. Instal Dependensi di Semua Service

```bash
cd api-gateway && bun install && cd ..
cd auth-service && bun install && cd ..
cd todo-service && bun install && cd ..
cd notification-service && bun install && cd ..
```

### 2. Konfigurasi Environment Variables (`.env`)

Buat file `.env` di masing-masing folder service:

- **`api-gateway/.env`**
  ```env
  PORT=3000
  JWT_SECRET=rahasia_super_aman
  AUTH_SERVICE_URL=[http://127.0.0.1:3001](http://127.0.0.1:3001)
  TODO_SERVICE_URL=[http://127.0.0.1:3002](http://127.0.0.1:3002)
  NOTIFICATION_SERVICE_URL=[http://127.0.0.1:3003](http://127.0.0.1:3003)
  ```

- **`auth-service/.env`**
  ```env
  PORT=3001
  JWT_SECRET=rahasia_super_aman
  ```

- **`todo-service/.env`**
  ```env
  PORT=3002
  NOTIFICATION_SERVICE_URL=[http://127.0.0.1:3003](http://127.0.0.1:3003)
  ```

- **`notification-service/.env`**
  ```env
  PORT=3003
  ```

> **Penting:** Nilai `JWT_SECRET` pada `api-gateway` dan `auth-service` **harus sama persis**.

### 3. Jalankan Keempat Service di Terminal Terpisah

```bash
# Terminal 1 - Auth Service (:3001)
cd auth-service && bun run dev

# Terminal 2 - Todo Service (:3002)
cd todo-service && bun run dev

# Terminal 3 - Notification Service (:3003)
cd notification-service && bun run dev

# Terminal 4 - API Gateway (:3000)
cd api-gateway && bun run dev
```

---

## Pengujian End-to-End via Scalar UI

Setelah seluruh service berjalan (baik via Docker maupun lokal), buka **`http://localhost:3000/docs`** di browser:

1. **Registrasi & Login (`Auth Service`):**
   - Daftarkan akun baru melalui `POST /auth/register`.
   - Login melalui `POST /auth/login` dan salin `token` JWT dari respons.
2. **Buat Tugas Baru (`Todo Service`):**
   - Pindah *dropdown* kiri atas ke **Todo Service**.
   - Masukkan token JWT pada bagian **Authentication (Bearer)** di endpoint `POST /todos`, lalu kirim payload tugas baru.
3. **Cek Notifikasi Otomatis (`Notification Service`):**
   - Pindah *dropdown* kiri atas ke **Notification Service**.
   - Jalankan `GET /notifications` menggunakan token JWT yang sama—notifikasi *"Tugas Baru Dibuat"* akan muncul secara otomatis hasil komunikasi internal dari **Todo Service**.

---

## Referensi

- [Docker Desktop Official](https://www.docker.com/products/docker-desktop/) — Unduh dan instal Docker Desktop (termasuk Docker Engine & Docker Compose)
- [Install WSL | Microsoft Learn](https://learn.microsoft.com/en-us/windows/wsl/install) — Dokumentasi resmi instalasi Windows Subsystem for Linux (WSL 2) di Windows
- [Bun Documentation](https://bun.com/docs) — Dokumentasi resmi runtime Bun & `bun:sqlite`
- [Scalar API Reference](https://github.com/scalar/scalar) — Dokumentasi antarmuka OpenAPI interaktif