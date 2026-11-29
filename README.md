# Padi Padi Villa — Property Management & Booking System

A production-grade full-stack web application built for **Padi Padi Villa** located in Alor Setar, Kedah, Malaysia.

## Features Included

1. **Public Guest Website**:
   - Hero section featuring the real uploaded pool & paddy view photo (`IMG-20261128-WA0008_093cea55.jpg`).
   - Photo gallery with lightbox showcasing all real homestay images and video.
   - Highlights & amenities (4 bedrooms, 5 bathrooms, private pool + kids pool, AC, Coway water filter, BBQ, etc.).
   - Room package pricing table (1 room = RM150, 2 rooms = RM250, 3 rooms = RM300, 4 rooms = RM400 per night).
   - Interactive availability calendar and booking modal with real-time date conflict checking.
   - Step-by-step guest booking flow with Hong Leong Bank transfer details (Rozali bin Zainul Abidin: `16451612807`) and payment proof upload (JPG, PNG, PDF).
   - WhatsApp quick-contact buttons with prefilled booking references.

2. **Secure Admin / Owner Dashboard**:
   - Operations-first overview with today's metrics, pending review receipts, confirmed bookings, revenue, and urgent notes (`Catatan & Tindakan`).
   - **Villa Journal & Booking Notes**: Rich operational notes categorized by Maintenance, Cleaning, Payment, Supplies, etc. with priorities, due dates, statuses, and booking timelines.
   - **Booking Management & Conflict Resolution**: Filter by status, view uploaded proofs, verify deposits (`Confirmed`), reject proofs with reasons, record balances, record security deposit RM100 refunds, and generate downloadable/printable official receipts.
   - **Manual Bookings & Date Blocking**: Owner can add manual bookings or block dates for maintenance with atomic conflict checks.
   - **Customisation**: Edit room package rates per night, bank details, contact numbers, house rules, FAQs, and gallery without code.

## Tech Stack & Architecture
- **Frontend**: React 19, Vite, Tailwind CSS (v4), Lucide React icons.
- **Backend**: Node.js & Express (`server.ts`) with robust file storage (`data/db.json`), multer for secure proof uploads, and atomic reservation locking per calendar night (check-in inclusive, check-out exclusive) to prevent double-booking.

## Getting Started & Development
1. Install dependencies: `npm install`
2. Run development server: `npm run dev`
3. Build for production: `npm run build`

## Accessing Admin Portal
Click the lock icon on the top right of the public website and enter the admin PIN (`1234`) to access the management dashboard.
