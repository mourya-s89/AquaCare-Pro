# 🚰 AquaCare Pro

**AquaCare Pro** is a full-stack water purifier management platform built with **Next.js 16**, **Prisma ORM**, and **MongoDB Atlas**. It provides a complete lifecycle management system — from customer enquiries to order tracking, installation scheduling, warranty management, and WhatsApp notification support.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Google OAuth** | One-click login with Google accounts |
| 🛍️ **Product Catalog** | Browsable purifier catalog with image upload and specs |
| 📋 **Enquiry Pipeline** | Admin workflow board from enquiry → installation → warranty |
| 📅 **Service Scheduling** | Calendar view for all technician service jobs |
| 🛡️ **Warranty Tracker** | QR code certificates, expiry tracking, PDF download |
| 📲 **WhatsApp Notifications** | Automatic customer WhatsApp links on status changes |
| 👷 **Technician Portal** | Field engineer view for assigned installation/service jobs |
| 🔔 **Notification Centre** | In-app lifecycle notifications per customer |
| 📊 **Admin Reports** | Revenue charts, category distribution, pipeline analytics |
| 📱 **Fully Responsive** | Mobile-first design with collapsible drawer navigation |

---

## 🚀 Quick Start (Local Development)

### 1. Clone the repository

```bash
git clone https://github.com/mourya-s89/AquaCare-Pro.git
cd AquaCare-Pro
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

| Variable | Description |
|---|---|
| `DATABASE_URL` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random secret string (min 32 chars) |
| `NEXT_PUBLIC_APP_URL` | Your app's base URL |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | Admin WhatsApp number (e.g. `919876543210`) |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |

### 4. Push Prisma schema to MongoDB

```bash
npm run prisma:push
```

### 5. Run the development server

```bash
npm run dev
```

Visit **http://localhost:3000**

---

## 🌐 Deploying to Vercel (Recommended)

### Step 1 — Import Project

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository: `mourya-s89/AquaCare-Pro`
3. Vercel auto-detects Next.js — no framework config needed

### Step 2 — Set Environment Variables

In **Vercel Dashboard → Settings → Environment Variables**, add:

```
DATABASE_URL          = mongodb+srv://...
JWT_SECRET            = <your-random-secret>
NEXT_PUBLIC_APP_URL   = https://your-deployment-url.vercel.app
NEXT_PUBLIC_WHATSAPP_PHONE = 91xxxxxxxxxx
GOOGLE_CLIENT_ID      = ...apps.googleusercontent.com
GOOGLE_CLIENT_SECRET  = GOCSPX-...
```

> ⚠️ **Important:** Update `NEXT_PUBLIC_APP_URL` to your actual Vercel domain after first deploy.

### Step 3 — Update Google OAuth Redirect URI

In [Google Cloud Console](https://console.cloud.google.com):
- Go to **APIs & Services → Credentials → OAuth 2.0 Client**
- Add Authorized redirect URI: `https://your-app.vercel.app/api/auth/google/callback`

### Step 4 — Deploy

Vercel will automatically:
1. Run `npm install` (triggers `postinstall` → `prisma generate`)
2. Run `npm run build` (triggers `prisma generate && next build`)
3. Deploy the app

---

## 🗄️ Database Setup (MongoDB Atlas)

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a **database user** with read/write access
3. Add your IP to the **Network Access** list (or use `0.0.0.0/0` for all)
4. Copy the connection string and use it as `DATABASE_URL`

> MongoDB Atlas free tier (M0) works perfectly for this app.

---

## 👥 User Roles

| Role | Access |
|---|---|
| **CUSTOMER** | Dashboard, orders, warranty, service requests |
| **TECHNICIAN** | Assigned job list, status updates |
| **ADMIN** | Full access — products, enquiries, users, reports |

To promote your Google account to **ADMIN**, run this after first login:

```bash
# Using MongoDB Atlas Data Explorer or mongosh
db.User.updateOne({ email: "your@gmail.com" }, { $set: { role: "ADMIN" } })
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Database | MongoDB Atlas via Prisma ORM |
| Auth | Google OAuth 2.0 + JWT (HTTP-only cookies) |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| PDF/QR | jsPDF + html2canvas + qrcode.react |
| Icons | Lucide React |
| Animations | Framer Motion |

---

## 📁 Project Structure

```
aquacare-pro/
├── prisma/
│   └── schema.prisma          # Database schema (MongoDB)
├── public/                    # Static assets
├── src/
│   ├── app/
│   │   ├── admin/dashboard/   # Admin portal
│   │   ├── dashboard/         # Customer portal
│   │   ├── technician/        # Technician portal
│   │   ├── products/          # Public product catalog
│   │   ├── api/               # All API routes
│   │   └── page.tsx           # Landing page
│   ├── components/            # Reusable UI components
│   ├── context/               # React contexts (Auth)
│   └── lib/                   # Utilities & services
├── .env.example               # Environment variable template
└── next.config.ts             # Next.js configuration
```

---

## 📜 License

MIT © 2026 AquaCare Pro
