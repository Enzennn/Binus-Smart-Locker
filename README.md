Binus Smart Locker (BSL)

Binus Smart Locker adalah aplikasi fullstack untuk manajemen loker pintar, mencakup pengelolaan data dosen, pemindaian kartu RFID/UID, dan pemantauan akses loker.

Tech Stack

 Frontend
- Framework: React 19.2.0 (TypeScript)
- Build Tool: Vite 7.3.1
- Styling: TailwindCSS 4.2.1 & Chakra UI 3.33.0
- Routing: React Router 7.13.1
- Icons: Lucide React & LineIcons

Backend
- Framework: .NET 10.0 (Web API)
- ORM: Entity Framework Core 10.0.2
- Database: Supabase (PostgreSQL)
- Documentation: Swagger/OpenAPI (Swashbuckle 10.1.4)

Quick Start Guide (Local Development)

Prasyarat
- [Node.js](https://nodejs.org/) (versi LTS direkomendasikan)
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Supabase](https://supabase.com/) 

Langkah-langkah Menjalankan Aplikasi

1. Persiapan Database
Pastikan sudah membuat database di supabase. Konfigurasi defaultconnection menggunakan URL supabase (`Host=db.xxxxxxxxx.supabase.co;Database=postgres;Username=postgres;Password=[YOUR_PASSWORD];SSL Mode=Require;Trust Server Certificate=true"`). Sesuaikan *connection string* pada file `backend/appsettings.json`.

 2. Jalankan Backend
Buka terminal baru di direktori akar:
```powershell
cd backend
dotnet restore
dotnet ef database update
dotnet run
```
Backend akan berjalan di [http://localhost:5000](http://localhost:5000) (atau port lain sesuai konfigurasi `launchSettings.json`).

 3. Jalankan Frontend
Buka terminal baru lainnya di direktori akar:
```powershell
cd frontend
npm install
npm run dev
```
Aplikasi frontend akan dapat diakses di [http://localhost:5173](http://localhost:5173).

Struktur Proyek
- `/backend`: Berisi logika API, model data, dan migrasi database.
- `/frontend`: Berisi antarmuka pengguna berbasis React dengan komponen modular.
- `/frontend/src/components`: Komponen UI yang dapat digunakan kembali (TabelDosen, SearchBarDosen, dll).
- `/frontend/src/routes`: Halaman utama aplikasi (Dosen, Loker, Log).
