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