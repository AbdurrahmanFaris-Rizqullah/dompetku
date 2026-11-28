# Dompetku 💰

Aplikasi manajemen keuangan pribadi modern berbasis web — multi-user, aman, dan dirancang untuk penggunaan harian.

## Fitur Utama

- 🔐 **Autentikasi multi-user** — registrasi, login, logout, ganti password
- 💳 **Manajemen akun** — tunai, bank, e-wallet, akun kustom
- 📊 **Transaksi lengkap** — pemasukan, pengeluaran, transfer antar akun
- 📈 **Laporan keuangan** — bulanan, tahunan, grafik Recharts, ekspor CSV
- 🎯 **Anggaran** — batas pengeluaran per kategori dengan indikator visual
- 🐷 **Target tabungan** — pantau progress tabungan dengan kontribusi terlacak
- 🧾 **Upload struk** — lampiran receipt via Cloudinary
- 📱 **Responsif** — sidebar desktop + bottom nav mobile

## Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS v4 |
| Auth | Auth.js v5 (next-auth@beta) + bcryptjs |
| Database | PostgreSQL + Prisma ORM |
| Charts | Recharts |
| Icons | Lucide React |
| Upload | Cloudinary |
| Deploy | Vercel |

## Setup

### 1. Clone & Install

```bash
git clone <repo>
cd dompetku
npm install --legacy-peer-deps
```

### 2. Environment Variables

```bash
cp .env.example .env
```

Isi `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/dompetku"
AUTH_SECRET="generate-dengan-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"

# Cloudinary (opsional untuk upload struk)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud-name"
```

### 3. Database

```bash
# Push schema ke database
npx prisma db push

# Generate Prisma client
npx prisma generate

# (Opsional) Seed data demo
npm run db:seed
```

### 4. Jalankan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

### Demo Account (setelah seed)
- **Email:** demo@dompetku.app
- **Password:** Demo1234!

## Struktur Folder

```
dompetku/
├── app/
│   ├── (app)/          # Halaman yang dilindungi autentikasi
│   │   ├── page.tsx    # Dashboard / Overview
│   │   ├── transactions/
│   │   ├── accounts/
│   │   ├── reports/
│   │   ├── budgets/
│   │   ├── savings/
│   │   └── settings/
│   ├── (auth)/         # Halaman autentikasi
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/
│   └── api/            # Route Handlers
│       ├── auth/
│       ├── accounts/
│       ├── categories/
│       ├── transactions/
│       ├── transfers/
│       ├── budgets/
│       ├── savings/
│       ├── reports/
│       └── upload/
├── components/
│   ├── layout/         # AppSidebar, MobileNavigation
│   ├── dashboard/      # DashboardClient
│   ├── transactions/   # TransactionItem, TransactionModal, etc.
│   ├── accounts/       # AccountsClient, AccountFormModal
│   ├── reports/        # ReportsClient
│   ├── budgets/        # BudgetsClient
│   ├── savings/        # SavingsClient
│   ├── settings/       # SettingsClient
│   ├── charts/         # Recharts wrappers
│   └── ui/             # Modal, EmptyState, Skeleton, etc.
├── lib/
│   ├── prisma.ts       # Prisma singleton
│   ├── auth.ts         # Auth.js config
│   ├── utils.ts        # Formatter, helpers
│   ├── validations.ts  # Zod schemas
│   ├── cloudinary.ts   # Cloudinary integration
│   └── default-data.ts # Default categories & colors
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── seed.ts         # Seed script
└── middleware.ts        # Route protection
```

## API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/auth/register` | Registrasi user baru |
| GET/POST | `/api/accounts` | Daftar & buat akun |
| PATCH/DELETE | `/api/accounts/[id]` | Update & hapus akun |
| GET/POST | `/api/categories` | Daftar & buat kategori |
| GET/POST | `/api/transactions` | Daftar & buat transaksi |
| PATCH/DELETE | `/api/transactions/[id]` | Update & hapus transaksi |
| GET/POST | `/api/transfers` | Transfer antar akun |
| GET | `/api/dashboard` | Data dashboard overview |
| GET | `/api/reports` | Laporan bulanan/tahunan |
| GET | `/api/reports/export` | Ekspor CSV |
| GET/POST | `/api/budgets` | Kelola anggaran |
| GET/POST | `/api/savings` | Kelola target tabungan |
| POST | `/api/savings/[id]/contribute` | Tambah kontribusi tabungan |
| POST | `/api/upload` | Upload struk/lampiran |
| GET/PATCH | `/api/user/profile` | Profil user |
| POST | `/api/user/password` | Ganti password |

## Keamanan

- Password di-hash dengan bcryptjs (salt rounds: 12)
- Setiap endpoint verifikasi kepemilikan data dari sesi (tidak percaya client)
- Validasi input dengan Zod di semua endpoint
- Middleware melindungi semua route app
- Cloudinary credentials tidak pernah dikirim ke frontend

## Deploy ke Vercel

1. Push ke GitHub
2. Import project di [vercel.com](https://vercel.com)
3. Set environment variables di Vercel dashboard
4. Gunakan Vercel Postgres atau Supabase/Neon untuk PostgreSQL
5. Deploy

---

Made with ❤️ for daily financial management
