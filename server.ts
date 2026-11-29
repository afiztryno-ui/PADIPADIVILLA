/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOADS_DIR = path.resolve(__dirname, 'public', 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Multer setup for proof uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, 'proof-' + uniqueSuffix + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, and PDF are allowed.'));
    }
  }
});

interface RoomPackage {
  id: string;
  name: string;
  rooms: number;
  ratePerNight: number;
  description: string;
  active: boolean;
}

interface PropertySettings {
  villaName: string;
  tagline: string;
  location: string;
  description: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  contactHjAli: string;
  contactPuanZaleha: string;
  checkInTime: string;
  checkOutTime: string;
  securityDeposit: number;
  heroImage: string;
  rules: string[];
  faqs: { q: string; a: string }[];
  amenities: { name: string; category: string; icon: string }[];
  nearby: { name: string; distance: string; description: string }[];
}

interface Booking {
  id: string;
  reference: string;
  guestName: string;
  whatsapp: string;
  adults: number;
  children: number;
  roomPackageId: string;
  roomPackageName: string;
  roomsCount: number;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  nightsCount: number;
  ratePerNight: number;
  accommodationTotal: number;
  securityDeposit: number;
  totalDueNow: number;
  accommodationBalance: number;
  specialRequest?: string;
  status: 'Awaiting Deposit' | 'Receipt Submitted' | 'Confirmed' | 'Checked In' | 'Completed' | 'Cancelled' | 'Rejected';
  paymentStatus: {
    deposit: 'Unpaid' | 'Proof Submitted' | 'Verified' | 'Rejected';
    balance: 'Unpaid' | 'Proof Submitted' | 'Verified' | 'Rejected';
    refund: 'Pending' | 'Refunded';
  };
  proofFile?: string;
  proofUploadedAt?: string;
  balanceProofFile?: string;
  balanceProofUploadedAt?: string;
  rejectionReason?: string;
  refundDetails?: {
    refundedAt: string;
    amount: number;
    reference: string;
  };
  createdAt: string;
  isManual?: boolean;
}

interface ReservationDay {
  date: string; // YYYY-MM-DD
  bookingId: string;
  type: 'booking' | 'block';
  reason?: string;
}

interface Note {
  id: string;
  type: 'booking' | 'journal';
  bookingId?: string;
  title: string;
  body: string;
  category: 'Booking' | 'Maintenance' | 'Cleaning' | 'Payment' | 'Customer Request' | 'Supplies' | 'General';
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  dueDate?: string;
  status: 'Open' | 'In Progress' | 'Done' | 'Archived';
  pinned: boolean;
  author: string;
  createdAt: string;
  updatedAt: string;
  attachment?: string;
}

interface AuditLog {
  id: string;
  action: string;
  details: string;
  user: string;
  timestamp: string;
}

interface DB {
  settings: PropertySettings;
  roomPackages: RoomPackage[];
  bookings: Booking[];
  reservationDays: ReservationDay[];
  notes: Note[];
  auditLogs: AuditLog[];
  gallery: { id: string; url: string; caption: string; category: string }[];
}

const defaultDB: DB = {
  settings: {
    villaName: "Padi Padi Villa",
    tagline: "Homestay Bajet & Pemandangan Sawah Padi di Alor Setar",
    location: "Alor Setar, Kedah, Malaysia",
    description: "Nikmati ketenangan desa di Padi Padi Villa dengan kolam renang peribadi, kolam kanak-kanak, 4 bilik berhawa dingin, dan pemandangan sawah padi yang menenangkan.",
    bankName: "Hong Leong Bank",
    accountName: "Rozali bin Zainul Abidin",
    accountNumber: "16451612807",
    contactHjAli: "012-4364606",
    contactPuanZaleha: "017-4728030",
    checkInTime: "3:00 Petang",
    checkOutTime: "12:00 Tengahhari",
    securityDeposit: 100,
    heroImage: "/assets/aistudio/IMG-20261128-WA0008_093cea55.jpg",
    rules: [
      "Dilarang merokok di dalam bilik (Merokok hanya di kawasan luar yang disediakan)",
      "Menjaga kebersihan dan adab sopan sepanjang penginapan",
      "BBQ dibenarkan di ruang yang disediakan",
      "Haiwan peliharaan tidak dibenarkan",
      "Pasangan bukan muhrim tidak dibenarkan sama sekali"
    ],
    faqs: [
      { q: "Berapakah deposit keselamatan?", a: "Deposit keselamatan adalah RM100 dan dibayar semasa tempahan. Ia akan dipulangkan dalam masa 24 jam selepas daftar keluar." },
      { q: "Bilakah baki bayaran dijelaskan?", a: "Baki penuh penginapan perlu dijelaskan 1 hari sebelum tarikh daftar masuk." },
      { q: "Adakah tuala dan kelengkapan mandi disediakan?", a: "Ya, tuala, air mandian panas, dan kelengkapan asas disediakan untuk tetamu." }
    ],
    amenities: [
      { name: "4 Bilik Tidur & 5 Bilik Air", category: "Bilik", icon: "Bed" },
      { name: "Kolam Renang Peribadi & Kolam Kanak-Kanak", category: "Rekreasi", icon: "Waves" },
      { name: "Penyaman Udara (4 Unit) & Kipas (2 Unit)", category: "Keselesaan", icon: "Wind" },
      { name: "Ruang Tamu & TV LED 32 inci (MYTV)", category: "Hiburan", icon: "Tv" },
      { name: "Dapur Lengkap (Gas, Periuk Nasi, Coway, Cerek)", category: "Dapur", icon: "Utensils" },
      { name: "Mesin Basuh & Ampaian", category: "Kemudahan", icon: "Shirt" },
      { name: "Set Seterika & Papan Seterika", category: "Kemudahan", icon: "Sparkles" },
      { name: "Kawasan Parkir Luas & BBQ", category: "Luar", icon: "Car" }
    ],
    nearby: [
      { name: "Aman Central", distance: "10 minit", description: "Pusat beli-belah utama Alor Setar." },
      { name: "Bandar Alor Setar", distance: "8 minit", description: "Pusat bandar dan mercu tanda sejarah." },
      { name: "Jeti Kuala Kedah", distance: "5 minit", description: "Perjalanan feri ke Langkawi." },
      { name: "Lapangan Terbang Sultan Abdul Halim", distance: "25 minit", description: "Hub penerbangan utama Kedah." },
      { name: "Laksa Teluk Kechai & Kopi Ceria", distance: "1 minit", description: "Destinasi makanan popular tempatan." }
    ]
  },
  roomPackages: [
    { id: "pkg-1", name: "1 Bilik", rooms: 1, ratePerNight: 150, description: "Sesuai untuk pasangan atau keluarga kecil (1 bilik berhawa dingin).", active: true },
    { id: "pkg-2", name: "2 Bilik", rooms: 2, ratePerNight: 250, description: "Sesuai untuk keluarga sederhana (2 bilik berhawa dingin).", active: true },
    { id: "pkg-3", name: "3 Bilik", rooms: 3, ratePerNight: 300, description: "Sesuai untuk rombongan keluarga (3 bilik berhawa dingin).", active: true },
    { id: "pkg-4", name: "4 Bilik (Seluruh Villa)", rooms: 4, ratePerNight: 400, description: "Eksklusif seluruh villa untuk privasi penuh keluarga besar.", active: true }
  ],
  bookings: [],
  reservationDays: [],
  notes: [
    {
      id: "note-1",
      type: "journal",
      title: "Pemeriksaan Pam Kolam Renang",
      body: "Pastikan penapis kolam dibersihkan setiap hari Jumaat sebelum tetamu hujung minggu.",
      category: "Maintenance",
      priority: "High",
      dueDate: "2026-12-01",
      status: "Open",
      pinned: true,
      author: "Hj Ali",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  auditLogs: [
    {
      id: "log-1",
      action: "SISTEM DIMULAKAN",
      details: "Pangkalan data Padi Padi Villa dimulakan dengan tetapan lalai.",
      user: "Sistem",
      timestamp: new Date().toISOString()
    }
  ],
  gallery: [
    { id: "g-1", url: "/assets/aistudio/IMG-20261128-WA0008_093cea55.jpg", caption: "Pemandangan kolam renang dan sawah padi", category: "Kolam & Luar" },
    { id: "g-2", url: "/assets/aistudio/IMG-20261128-WA0012_6bd205c8.jpg", caption: "Bilik tidur utama berhawa dingin", category: "Bilik Tidur" },
    { id: "g-3", url: "/assets/aistudio/IMG-20261128-WA0014_7400e899.jpg", caption: "Keluarga bilik tidur kedua", category: "Bilik Tidur" },
    { id: "g-4", url: "/assets/aistudio/IMG-20261128-WA0015_422a2c94.jpg", caption: "Ruang dapur lengkap dengan Coway", category: "Dapur" },
    { id: "g-5", url: "/assets/aistudio/IMG-20261128-WA0016_341117c1.jpg", caption: "Ruang tamu selesa dengan TV LED", category: "Ruang Tamu" },
    { id: "g-6", url: "/assets/aistudio/IMG-20261128-WA0017_dab3120b.jpg", caption: "Kawasan parkir luas dengan garaj", category: "Luar" },
    { id: "g-7", url: "/assets/aistudio/IMG-20261128-WA0018_7dda61b5.jpg", caption: "Bilik mandi moden dengan pemanas air", category: "Bilik Air" },
    { id: "g-8", url: "/assets/aistudio/IMG-20261128-WA0019_8a41612e.jpg", caption: "Kolam kanak-kanak air pancut", category: "Kolam & Luar" },
    { id: "g-9", url: "/assets/aistudio/IMG-20261128-WA0020_86121694.jpg", caption: "Kawasan BBQ luar", category: "Luar" },
    { id: "g-10", url: "/assets/aistudio/IMG-20261128-WA0021_1b1a0d58.jpg", caption: "Bilik tidur selesa", category: "Bilik Tidur" },
    { id: "g-11", url: "/assets/aistudio/IMG-20261128-WA0022_19a4a640.jpg", caption: "Kemudahan seterika", category: "Kemudahan" },
    { id: "g-12", url: "/assets/aistudio/IMG-20261128-WA0023_5a67046f.jpg", caption: "Pemandangan sawah dari anjung", category: "Luar" },
    { id: "g-13", url: "/assets/aistudio/IMG-20261128-WA0024_e3489345.jpg", caption: "Penyaman udara dan kemudahan", category: "Bilik Tidur" },
    { id: "g-14", url: "/assets/aistudio/IMG-20261128-WA0025_cfdd4100.jpg", caption: "Bilik air bersih dan ceria", category: "Bilik Air" }
  ]
};

function readDB(): DB {
  let db = defaultDB;
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      db = JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading DB:', e);
  }
  if (db.settings && db.settings.heroImage) {
    db.settings.heroImage = db.settings.heroImage.replace('/public/assets/', '/assets/');
  }
  if (db.gallery) {
    db.gallery = db.gallery.map(g => ({
      ...g,
      url: g.url.replace('/public/assets/', '/assets/')
    }));
  }
  return db;
}

function writeDB(db: DB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing DB:', e);
  }
}

function logAudit(action: string, details: string, user: string = 'Sistem') {
  const db = readDB();
  db.auditLogs.unshift({
    id: 'log-' + Date.now() + '-' + Math.round(Math.random() * 1000),
    action,
    details,
    user,
    timestamp: new Date().toISOString()
  });
  writeDB(db);
}

// Helper to get dates between checkIn (inclusive) and checkOut (exclusive)
function getDatesInRange(checkIn: string, checkOut: string): string[] {
  const dates: string[] = [];
  let curr = new Date(checkIn);
  const end = new Date(checkOut);
  while (curr < end) {
    dates.push(curr.toISOString().split('T')[0]);
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get('/api/settings', (req, res) => {
    const db = readDB();
    res.json(db.settings);
  });

  app.put('/api/settings', (req, res) => {
    const db = readDB();
    db.settings = { ...db.settings, ...req.body };
    writeDB(db);
    logAudit('KEMASKINI TETAPAN', 'Tetapan homestay telah dikemaskini.', 'Admin');
    res.json(db.settings);
  });

  app.get('/api/room-packages', (req, res) => {
    const db = readDB();
    res.json(db.roomPackages);
  });

  app.put('/api/room-packages/:id', (req, res) => {
    const db = readDB();
    const idx = db.roomPackages.findIndex(p => p.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Pakej bilik tidak dijumpai' });
    }
    db.roomPackages[idx] = { ...db.roomPackages[idx], ...req.body };
    writeDB(db);
    logAudit('KEMASKINI PAKEJ', `Pakej ${db.roomPackages[idx].name} dikemaskini.`, 'Admin');
    res.json(db.roomPackages[idx]);
  });

  app.get('/api/gallery', (req, res) => {
    const db = readDB();
    res.json(db.gallery);
  });

  app.post('/api/gallery', (req, res) => {
    const db = readDB();
    const newItem = {
      id: 'g-' + Date.now(),
      url: req.body.url,
      caption: req.body.caption || '',
      category: req.body.category || 'Luar'
    };
    db.gallery.push(newItem);
    writeDB(db);
    res.json(newItem);
  });

  app.delete('/api/gallery/:id', (req, res) => {
    const db = readDB();
    db.gallery = db.gallery.filter(g => g.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
  });

  // Availability check
  app.get('/api/availability', (req, res) => {
    const { checkIn, checkOut } = req.query;
    const db = readDB();

    // Clean up expired temporary holds (e.g. holds older than 30 mins with no proof)
    const now = new Date().getTime();
    const activeBookings = db.bookings.filter(b => {
      if (b.status === 'Cancelled' || b.status === 'Rejected') return false;
      if (b.status === 'Awaiting Deposit') {
        const createdTime = new Date(b.createdAt).getTime();
        if (now - createdTime > 30 * 60 * 1000 && !b.proofFile) {
          return false; // expired hold
        }
      }
      return true;
    });

    // Rebuild active reservation days
    let validDays: ReservationDay[] = [];
    activeBookings.forEach(b => {
      const dates = getDatesInRange(b.checkIn, b.checkOut);
      dates.forEach(d => {
        validDays.push({ date: d, bookingId: b.id, type: 'booking' });
      });
    });

    // Add manual blocks
    // We can store manual blocks in reservationDays or separate blocks array
    const occupiedDatesMap: Record<string, string> = {};
    validDays.forEach(v => {
      occupiedDatesMap[v.date] = v.bookingId;
    });

    db.reservationDays.forEach(r => {
      if (r.type === 'block') {
        occupiedDatesMap[r.date] = 'BLOCK';
      }
    });

    if (checkIn && checkOut) {
      const requestedDates = getDatesInRange(checkIn as string, checkOut as string);
      let isAvailable = true;
      for (const d of requestedDates) {
        if (occupiedDatesMap[d]) {
          isAvailable = false;
          break;
        }
      }
      return res.json({ isAvailable, occupiedDates: Object.keys(occupiedDatesMap) });
    }

    res.json({ occupiedDates: Object.keys(occupiedDatesMap) });
  });

  // Get Bookings
  app.get('/api/bookings', (req, res) => {
    const db = readDB();
    res.json(db.bookings);
  });

  // Get Single Booking
  app.get('/api/bookings/:id', (req, res) => {
    const db = readDB();
    const booking = db.bookings.find(b => b.id === req.params.id || b.reference === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Tempahan tidak dijumpai' });
    }
    const notes = db.notes.filter(n => n.bookingId === booking.id);
    res.json({ booking, notes });
  });

  // Create Booking (Atomic transaction logic)
  app.post('/api/bookings', (req, res) => {
    const db = readDB();
    const { guestName, whatsapp, adults, children, roomPackageId, checkIn, checkOut, specialRequest } = req.body;

    if (!guestName || !whatsapp || !checkIn || !checkOut || !roomPackageId) {
      return res.status(400).json({ error: 'Sila lengkapkan maklumat tempahan yang wajib.' });
    }

    const pkg = db.roomPackages.find(p => p.id === roomPackageId);
    if (!pkg) {
      return res.status(400).json({ error: 'Pakej bilik tidak sah.' });
    }

    const nights = getDatesInRange(checkIn, checkOut).length;
    if (nights <= 0) {
      return res.status(400).json({ error: 'Tarikh daftar keluar mestilah selepas tarikh daftar masuk.' });
    }

    const requestedDates = getDatesInRange(checkIn, checkOut);

    // Check conflicts
    const now = new Date().getTime();
    const validBookings = db.bookings.filter(b => {
      if (b.status === 'Cancelled' || b.status === 'Rejected') return false;
      if (b.status === 'Awaiting Deposit') {
        const createdTime = new Date(b.createdAt).getTime();
        if (now - createdTime > 30 * 60 * 1000 && !b.proofFile) return false;
      }
      return true;
    });

    const occupiedDatesSet = new Set<string>();
    validBookings.forEach(b => {
      getDatesInRange(b.checkIn, b.checkOut).forEach(d => occupiedDatesSet.add(d));
    });
    db.reservationDays.forEach(r => {
      if (r.type === 'block') occupiedDatesSet.add(r.date);
    });

    for (const d of requestedDates) {
      if (occupiedDatesSet.has(d)) {
        return res.status(409).json({ error: `Tarikh ${d} sudah ditempah atau disekat. Sila pilih tarikh lain.` });
      }
    }

    const accommodationTotal = nights * pkg.ratePerNight;
    const securityDeposit = db.settings.securityDeposit;
    const totalDueNow = securityDeposit; // RM100 security deposit due at booking
    const accommodationBalance = accommodationTotal; // 100% due 1 day before check-in

    const refNumber = `PPV-${new Date().getFullYear()}-${String(db.bookings.length + 1).padStart(5, '0')}`;

    const newBooking: Booking = {
      id: 'bk-' + Date.now(),
      reference: refNumber,
      guestName,
      whatsapp,
      adults: Number(adults) || 1,
      children: Number(children) || 0,
      roomPackageId: pkg.id,
      roomPackageName: pkg.name,
      roomsCount: pkg.rooms,
      checkIn,
      checkOut,
      nightsCount: nights,
      ratePerNight: pkg.ratePerNight,
      accommodationTotal,
      securityDeposit,
      totalDueNow,
      accommodationBalance,
      specialRequest: specialRequest || '',
      status: 'Awaiting Deposit',
      paymentStatus: {
        deposit: 'Unpaid',
        balance: 'Unpaid',
        refund: 'Pending'
      },
      createdAt: new Date().toISOString()
    };

    db.bookings.push(newBooking);
    writeDB(db);

    logAudit('TEMPAHAN BARU', `Tempahan baru ${refNumber} dicipta oleh ${guestName} (${checkIn} hingga ${checkOut}).`, 'Tetamu');
    res.status(201).json(newBooking);
  });

  // Upload Payment Proof for Booking
  app.post('/api/bookings/:id/proof', upload.single('proof'), (req, res) => {
    const db = readDB();
    const booking = db.bookings.find(b => b.id === req.params.id || b.reference === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Tempahan tidak dijumpai' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Sila muat naik fail bukti pembayaran.' });
    }

    booking.proofFile = `/uploads/${req.file.filename}`;
    booking.proofUploadedAt = new Date().toISOString();
    booking.status = 'Receipt Submitted';
    booking.paymentStatus.deposit = 'Proof Submitted';

    writeDB(db);
    logAudit('BUKTI DIHANTAR', `Bukti bayaran deposit dimuat naik untuk tempahan ${booking.reference}.`, booking.guestName);
    res.json(booking);
  });

  // Verify Deposit (Admin) -> Confirmed
  app.post('/api/bookings/:id/verify-deposit', (req, res) => {
    const db = readDB();
    const booking = db.bookings.find(b => b.id === req.params.id || b.reference === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Tempahan tidak dijumpai' });
    }

    booking.status = 'Confirmed';
    booking.paymentStatus.deposit = 'Verified';

    writeDB(db);
    logAudit('SAH DEPOSIT', `Deposit RM100 untuk tempahan ${booking.reference} disahkan oleh admin.`, 'Admin');
    res.json(booking);
  });

  // Reject Proof (Admin)
  app.post('/api/bookings/:id/reject-proof', (req, res) => {
    const db = readDB();
    const booking = db.bookings.find(b => b.id === req.params.id || b.reference === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Tempahan tidak dijumpai' });
    }

    booking.status = 'Awaiting Deposit';
    booking.paymentStatus.deposit = 'Rejected';
    booking.rejectionReason = req.body.reason || 'Bukti bayaran tidak sah atau tidak jelas.';

    writeDB(db);
    logAudit('TOLAK BUKTI', `Bukti bayaran ditolak untuk tempahan ${booking.reference}: ${booking.rejectionReason}`, 'Admin');
    res.json(booking);
  });

  // Record Balance Payment
  app.post('/api/bookings/:id/balance', upload.single('balanceProof'), (req, res) => {
    const db = readDB();
    const booking = db.bookings.find(b => b.id === req.params.id || b.reference === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Tempahan tidak dijumpai' });
    }

    if (req.file) {
      booking.balanceProofFile = `/uploads/${req.file.filename}`;
      booking.balanceProofUploadedAt = new Date().toISOString();
      booking.paymentStatus.balance = 'Proof Submitted';
    } else if (req.body.verified) {
      booking.paymentStatus.balance = 'Verified';
    }

    writeDB(db);
    logAudit('BAYARAN BAKI', `Baki penginapan dikemaskini untuk ${booking.reference}.`, 'Admin');
    res.json(booking);
  });

  // Verify Balance Payment (Admin)
  app.post('/api/bookings/:id/verify-balance', (req, res) => {
    const db = readDB();
    const booking = db.bookings.find(b => b.id === req.params.id || b.reference === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Tempahan tidak dijumpai' });
    }
    booking.paymentStatus.balance = 'Verified';
    writeDB(db);
    logAudit('SAH BAKI', `Baki penginapan untuk ${booking.reference} disahkan penuh.`, 'Admin');
    res.json(booking);
  });

  // Record Security Deposit Refund
  app.post('/api/bookings/:id/refund', (req, res) => {
    const db = readDB();
    const booking = db.bookings.find(b => b.id === req.params.id || b.reference === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Tempahan tidak dijumpai' });
    }

    booking.paymentStatus.refund = 'Refunded';
    booking.refundDetails = {
      refundedAt: new Date().toISOString(),
      amount: req.body.amount || booking.securityDeposit,
      reference: req.body.reference || 'TRF-' + Date.now()
    };

    writeDB(db);
    logAudit('PEMULANGAN DEPOSIT', `Deposit keselamatan RM100 dipulangkan untuk ${booking.reference}.`, 'Admin');
    res.json(booking);
  });

  // Update Booking Status (Check-in, Complete, Cancel)
  app.patch('/api/bookings/:id', (req, res) => {
    const db = readDB();
    const booking = db.bookings.find(b => b.id === req.params.id || b.reference === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Tempahan tidak dijumpai' });
    }

    const oldStatus = booking.status;
    if (req.body.status) booking.status = req.body.status;
    if (req.body.specialRequest !== undefined) booking.specialRequest = req.body.specialRequest;

    writeDB(db);
    logAudit('STATUS TEMPAHAN', `Status tempahan ${booking.reference} ditukar dari ${oldStatus} kepada ${booking.status}.`, 'Admin');
    res.json(booking);
  });

  // Admin Manual Booking
  app.post('/api/manual-booking', (req, res) => {
    const db = readDB();
    const { guestName, whatsapp, roomPackageId, checkIn, checkOut, notes } = req.body;

    const pkg = db.roomPackages.find(p => p.id === roomPackageId);
    if (!pkg) return res.status(400).json({ error: 'Pakej tidak sah' });

    const nights = getDatesInRange(checkIn, checkOut).length;
    const requestedDates = getDatesInRange(checkIn, checkOut);

    // Check conflicts
    const occupiedDatesSet = new Set<string>();
    db.bookings.forEach(b => {
      if (b.status !== 'Cancelled' && b.status !== 'Rejected') {
        getDatesInRange(b.checkIn, b.checkOut).forEach(d => occupiedDatesSet.add(d));
      }
    });
    db.reservationDays.forEach(r => occupiedDatesSet.add(r.date));

    for (const d of requestedDates) {
      if (occupiedDatesSet.has(d)) {
        return res.status(409).json({ error: `Tarikh ${d} bertindih dengan tempahan sedia ada.` });
      }
    }

    const refNumber = `PPV-MAN-${new Date().getFullYear()}-${String(db.bookings.length + 1).padStart(5, '0')}`;

    const newBooking: Booking = {
      id: 'bk-man-' + Date.now(),
      reference: refNumber,
      guestName: guestName || 'Manual Booking',
      whatsapp: whatsapp || '0123456789',
      adults: 2,
      children: 0,
      roomPackageId: pkg.id,
      roomPackageName: pkg.name,
      roomsCount: pkg.rooms,
      checkIn,
      checkOut,
      nightsCount: nights,
      ratePerNight: pkg.ratePerNight,
      accommodationTotal: nights * pkg.ratePerNight,
      securityDeposit: db.settings.securityDeposit,
      totalDueNow: 0,
      accommodationBalance: 0,
      specialRequest: notes || 'Tempahan manual oleh pemilik',
      status: 'Confirmed',
      paymentStatus: {
        deposit: 'Verified',
        balance: 'Verified',
        refund: 'Pending'
      },
      createdAt: new Date().toISOString(),
      isManual: true
    };

    db.bookings.push(newBooking);
    writeDB(db);
    logAudit('TEMPAHAN MANUAL', `Tempahan manual ${refNumber} dicipta oleh Admin.`, 'Admin');
    res.status(201).json(newBooking);
  });

  // Admin Block Dates
  app.post('/api/block-dates', (req, res) => {
    const db = readDB();
    const { checkIn, checkOut, reason } = req.body;
    if (!checkIn || !checkOut) return res.status(400).json({ error: 'Sila masukkan tarikh mula dan akhir.' });

    const dates = getDatesInRange(checkIn, checkOut);
    // Check conflicts
    const occupiedDatesSet = new Set<string>();
    db.bookings.forEach(b => {
      if (b.status !== 'Cancelled' && b.status !== 'Rejected') {
        getDatesInRange(b.checkIn, b.checkOut).forEach(d => occupiedDatesSet.add(d));
      }
    });
    db.reservationDays.forEach(r => occupiedDatesSet.add(r.date));

    for (const d of dates) {
      if (occupiedDatesSet.has(d)) {
        return res.status(409).json({ error: `Tarikh ${d} sudah ditempah oleh tetamu.` });
      }
    }

    dates.forEach(d => {
      db.reservationDays.push({
        date: d,
        bookingId: 'BLOCK-' + Date.now(),
        type: 'block',
        reason: reason || 'Penyelenggaraan / Kegunaan Peribadi'
      });
    });

    writeDB(db);
    logAudit('SEKAT TARIKH', `Tarikh disekat dari ${checkIn} hingga ${checkOut}: ${reason}`, 'Admin');
    res.json({ success: true, datesBlocked: dates.length });
  });

  // Release blocked dates
  app.delete('/api/block-dates', (req, res) => {
    const { date } = req.query;
    const db = readDB();
    db.reservationDays = db.reservationDays.filter(r => r.date !== date || r.type !== 'block');
    writeDB(db);
    logAudit('BUKA SEKATAN', `Sekatan tarikh ${date} dibuka.`, 'Admin');
    res.json({ success: true });
  });

  // Notes & Journal Endpoints
  app.get('/api/notes', (req, res) => {
    const db = readDB();
    res.json(db.notes);
  });

  app.post('/api/notes', (req, res) => {
    const db = readDB();
    const { type, bookingId, title, body, category, priority, dueDate, author, pinned } = req.body;
    const newNote: Note = {
      id: 'note-' + Date.now(),
      type: type || 'journal',
      bookingId: bookingId || undefined,
      title,
      body,
      category: category || 'General',
      priority: priority || 'Normal',
      dueDate: dueDate || undefined,
      status: 'Open',
      pinned: !!pinned,
      author: author || 'Admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.notes.unshift(newNote);
    writeDB(db);
    logAudit('NOTA BARU', `Nota baru dicipta: ${title}`, author || 'Admin');
    res.status(201).json(newNote);
  });

  app.patch('/api/notes/:id', (req, res) => {
    const db = readDB();
    const idx = db.notes.findIndex(n => n.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Nota tidak dijumpai' });

    db.notes[idx] = {
      ...db.notes[idx],
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    writeDB(db);
    res.json(db.notes[idx]);
  });

  app.delete('/api/notes/:id', (req, res) => {
    const db = readDB();
    db.notes = db.notes.filter(n => n.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
  });

  // Reports & Metrics
  app.get('/api/reports', (req, res) => {
    const db = readDB();
    const confirmedBookings = db.bookings.filter(b => b.status === 'Confirmed' || b.status === 'Checked In' || b.status === 'Completed');
    
    let totalAccommodationRevenue = 0;
    let totalDepositsCollected = 0;
    let totalRefundsCompleted = 0;
    let outstandingBalance = 0;

    confirmedBookings.forEach(b => {
      totalAccommodationRevenue += b.accommodationTotal;
      totalDepositsCollected += b.securityDeposit;
      if (b.paymentStatus.balance !== 'Verified') {
        outstandingBalance += b.accommodationBalance;
      }
      if (b.paymentStatus.refund === 'Refunded') {
        totalRefundsCompleted += (b.refundDetails?.amount || b.securityDeposit);
      }
    });

    res.json({
      totalBookings: db.bookings.length,
      confirmedBookingsCount: confirmedBookings.length,
      totalAccommodationRevenue,
      totalDepositsCollected,
      totalRefundsCompleted,
      outstandingBalance,
      auditLogs: db.auditLogs.slice(0, 50)
    });
  });

  app.get('/api/audit-logs', (req, res) => {
    const db = readDB();
    res.json(db.auditLogs);
  });

  app.use(express.static(path.resolve(__dirname, 'public')));

  // Vite middleware for frontend development
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });

  app.use(vite.middlewares);

  const PORT = process.env.PORT || 3000;
  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Padi Padi Villa server running on http://localhost:${PORT}`);
  });
}

startServer();
