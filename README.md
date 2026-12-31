# LifePulse — Blood Donation Application (Client)

A modern, full-stack Blood Donation & Emergency Donor Network built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Better-Auth (MongoDB Adapter)**, and **Express.js** for Assignment-10_CAT_0002.

## Purpose
LifePulse connects voluntary blood donors with patients and hospitals in urgent need across all 64 districts and 497 upazilas of Bangladesh, providing seamless donor registration, role-based donation management, transparent organization funding, and an AI-powered blood donation assistant.

## Live URL
- **Frontend Live Site:** https://lifepulse-blood-donation-client.vercel.app
- **Backend API Server:** https://lifepulse-blood-donation-server.vercel.app

## Key Features
- **Role-Based Access Control (Admin, Volunteer, Donor):**
  - **Donor:** Register with ImgBB avatar upload and Bangladesh geocode (District & Upazila), create/edit/delete own blood donation requests, view 3 recent requests on Dashboard Home, filter & paginate all own requests, and mark `inprogress` requests as `done` or `canceled`.
  - **Volunteer:** View platform statistics & daily/weekly/monthly charts, view and filter all blood donation requests, and update donation statuses (edit/delete restricted).
  - **Admin:** Full platform statistics, daily/weekly/monthly analytics charts, user management (filter `active`/`blocked`, block/unblock, make volunteer, make admin via 3-dot dropdown), and full management over all blood donation requests.
- **Profile Management:** Read-only profile view with top **Edit** toggle (email remains permanently immutable) and **Save** button.
- **Public Marketplace & Donor Search:**
  - Public **Pending Blood Donation Requests** listing with private details & **Donate Confirmation Modal** (`pending` → `inprogress`).
  - Public **Search Donors** page (empty by default until Search is clicked) with cascading District/Upazila filters and **Download Results as PDF** bonus feature.
- **Organization Funding:** Private tabular funding history with **Give Fund** button integrated with Stripe / SSLCommerz payment gateways.
- **AI-Powered Blood Donation Chatbot:** Floating assistant answering donor eligibility, preparation, donation process, and aftercare questions with clear medical advice disclaimers.
- **Responsive Design & Animations:** Sidebar-only responsive dashboard layout, Framer Motion animations, consistent typography & equal-height cards, and rebranded **X** social icon.

## NPM Packages Used
- `next` (15.1.12), `react`, `react-dom`, `typescript`
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- `tailwindcss`, `clsx`, `tailwind-merge`, `lucide-react`
- `framer-motion` (UI animations)
- `recharts` (Admin/Volunteer daily, weekly, monthly charts)
- `jspdf`, `jspdf-autotable` (PDF export on Search Donors page)
- `sonner` (Toast notifications)

## Environment Variables
See `.env.example` for all required environment variables (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_IMGBB_API_KEY`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_DB_URI`, `DB_NAME`).
