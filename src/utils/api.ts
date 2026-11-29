/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// LocalStorage-backed API wrapper that falls back when backend /api routes are unavailable (e.g., on Vercel static hosting)

const STORAGE_KEY = 'padi_padi_villa_db_v1';

const defaultData = {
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
      { q: "Bilakah baki bayaran dijelaskan?", a: "Baki penuh penginapan perlu dijelaskan 1 hari sebelum tarikh daftar masuk." }
    ],
    amenities: [
      { name: "4 Bilik Tidur & 5 Bilik Air", category: "Bilik", icon: "Bed" },
      { name: "Kolam Renang Peribadi & Kolam Kanak-Kanak", category: "Rekreasi", icon: "Waves" },
      { name: "Penyaman Udara & Kipas", category: "Keselesaan", icon: "Wind" },
      { name: "Ruang Tamu & TV LED (MYTV)", category: "Hiburan", icon: "Tv" },
      { name: "Dapur Lengkap & Coway Water Filter", category: "Dapur", icon: "Utensils" },
      { name: "Mesin Basuh & Ampaian", category: "Kemudahan", icon: "Shirt" },
      { name: "Set Seterika", category: "Kemudahan", icon: "Sparkles" },
      { name: "Kawasan Parkir Luas & BBQ", category: "Luar", icon: "Car" }
    ],
    nearby: [
      { name: "Aman Central", distance: "10 minit", description: "Pusat beli-belah utama Alor Setar." },
      { name: "Bandar Alor Setar", distance: "8 minit", description: "Pusat bandar dan mercu tanda." },
      { name: "Jeti Kuala Kedah", distance: "5 minit", description: "Perjalanan feri ke Langkawi." },
      { name: "Lapangan Terbang Sultan Abdul Halim", distance: "25 minit", description: "Hub penerbangan Kedah." },
      { name: "Laksa Teluk Kechai", distance: "1 minit", description: "Destinasi makanan popular." }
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
      details: "Pangkalan data Padi Padi Villa dimulakan dengan storan tempatan.",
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

function getLocalDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
  return defaultData;
}

function saveLocalDB(db: any) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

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

export async function apiFetch(url: string, options?: RequestInit): Promise<any> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type');
    if (res.ok && contentType && contentType.includes('application/json')) {
      return await res.json();
    }
    // If backend returned HTML or error status, fall back to local storage handler
    throw new Error('Backend API unavailable, using local storage.');
  } catch (err) {
    // Fallback handler for Vercel static deployment using localStorage
    const db = getLocalDB();
    const urlObj = new URL(url, window.location.origin);
    const pathname = urlObj.pathname;
    const method = options?.method || 'GET';
    const body = options?.body ? JSON.parse(options.body as string) : null;

    if (pathname === '/api/settings') {
      if (method === 'PUT') {
        db.settings = { ...db.settings, ...body };
        saveLocalDB(db);
        return db.settings;
      }
      return db.settings;
    }

    if (pathname === '/api/room-packages') {
      return db.roomPackages;
    }

    if (pathname.startsWith('/api/room-packages/')) {
      const id = pathname.split('/')[3];
      const idx = db.roomPackages.findIndex((p: any) => p.id === id);
      if (idx !== -1 && method === 'PUT') {
        db.roomPackages[idx] = { ...db.roomPackages[idx], ...body };
        saveLocalDB(db);
        return db.roomPackages[idx];
      }
      return db.roomPackages[idx] || {};
    }

    if (pathname === '/api/gallery') {
      if (method === 'POST') {
        const newItem = { id: 'g-' + Date.now(), ...body };
        db.gallery.push(newItem);
        saveLocalDB(db);
        return newItem;
      }
      return db.gallery;
    }

    if (pathname === '/api/availability') {
      const checkIn = urlObj.searchParams.get('checkIn');
      const checkOut = urlObj.searchParams.get('checkOut');
      const occupiedDatesSet = new Set<string>();
      db.bookings.forEach((b: any) => {
        if (b.status !== 'Cancelled' && b.status !== 'Rejected') {
          getDatesInRange(b.checkIn, b.checkOut).forEach(d => occupiedDatesSet.add(d));
        }
      });
      db.reservationDays.forEach((r: any) => {
        if (r.type === 'block') occupiedDatesSet.add(r.date);
      });

      if (checkIn && checkOut) {
        const reqDates = getDatesInRange(checkIn, checkOut);
        let isAvailable = true;
        for (const d of reqDates) {
          if (occupiedDatesSet.has(d)) {
            isAvailable = false;
            break;
          }
        }
        return { isAvailable, occupiedDates: Array.from(occupiedDatesSet) };
      }
      return { occupiedDates: Array.from(occupiedDatesSet) };
    }

    if (pathname === '/api/bookings') {
      if (method === 'POST') {
        const pkg = db.roomPackages.find((p: any) => p.id === body.roomPackageId) || db.roomPackages[0];
        const nights = getDatesInRange(body.checkIn, body.checkOut).length;
        if (nights <= 0) throw new Error('Tarikh daftar keluar tidak sah.');

        // Conflict check
        const reqDates = getDatesInRange(body.checkIn, body.checkOut);
        const occupiedDatesSet = new Set<string>();
        db.bookings.forEach((b: any) => {
          if (b.status !== 'Cancelled' && b.status !== 'Rejected') {
            getDatesInRange(b.checkIn, b.checkOut).forEach(d => occupiedDatesSet.add(d));
          }
        });
        for (const d of reqDates) {
          if (occupiedDatesSet.has(d)) {
            throw new Error(`Tarikh ${d} sudah ditempah. Sila pilih tarikh lain.`);
          }
        }

        const accommodationTotal = nights * pkg.ratePerNight;
        const securityDeposit = db.settings.securityDeposit;
        const refNumber = `PPV-${new Date().getFullYear()}-${String(db.bookings.length + 1).padStart(5, '0')}`;

        const newBooking = {
          id: 'bk-' + Date.now(),
          reference: refNumber,
          guestName: body.guestName,
          whatsapp: body.whatsapp,
          adults: Number(body.adults) || 1,
          children: Number(body.children) || 0,
          roomPackageId: pkg.id,
          roomPackageName: pkg.name,
          roomsCount: pkg.rooms,
          checkIn: body.checkIn,
          checkOut: body.checkOut,
          nightsCount: nights,
          ratePerNight: pkg.ratePerNight,
          accommodationTotal,
          securityDeposit,
          totalDueNow: securityDeposit,
          accommodationBalance: accommodationTotal,
          specialRequest: body.specialRequest || '',
          status: 'Awaiting Deposit',
          paymentStatus: {
            deposit: 'Unpaid',
            balance: 'Unpaid',
            refund: 'Pending'
          },
          createdAt: new Date().toISOString()
        };

        db.bookings.push(newBooking);
        saveLocalDB(db);
        return newBooking;
      }
      return db.bookings;
    }

    if (pathname.endsWith('/proof')) {
      const parts = pathname.split('/');
      const id = parts[3];
      const b = db.bookings.find((item: any) => item.id === id || item.reference === id);
      if (b) {
        b.proofFile = '/assets/aistudio/IMG-20261128-WA0008_093cea55.jpg'; // simulated receipt proof
        b.proofUploadedAt = new Date().toISOString();
        b.status = 'Receipt Submitted';
        b.paymentStatus.deposit = 'Proof Submitted';
        saveLocalDB(db);
        return b;
      }
    }

    if (pathname.endsWith('/verify-deposit')) {
      const parts = pathname.split('/');
      const id = parts[3];
      const b = db.bookings.find((item: any) => item.id === id || item.reference === id);
      if (b) {
        b.status = 'Confirmed';
        b.paymentStatus.deposit = 'Verified';
        saveLocalDB(db);
        return b;
      }
    }

    if (pathname.endsWith('/reject-proof')) {
      const parts = pathname.split('/');
      const id = parts[3];
      const b = db.bookings.find((item: any) => item.id === id || item.reference === id);
      if (b) {
        b.status = 'Awaiting Deposit';
        b.paymentStatus.deposit = 'Rejected';
        saveLocalDB(db);
        return b;
      }
    }

    if (pathname.endsWith('/verify-balance')) {
      const parts = pathname.split('/');
      const id = parts[3];
      const b = db.bookings.find((item: any) => item.id === id || item.reference === id);
      if (b) {
        b.paymentStatus.balance = 'Verified';
        saveLocalDB(db);
        return b;
      }
    }

    if (pathname.endsWith('/refund')) {
      const parts = pathname.split('/');
      const id = parts[3];
      const b = db.bookings.find((item: any) => item.id === id || item.reference === id);
      if (b) {
        b.paymentStatus.refund = 'Refunded';
        b.refundDetails = { refundedAt: new Date().toISOString(), amount: 100, reference: 'REF-' + Date.now() };
        saveLocalDB(db);
        return b;
      }
    }

    if (pathname.startsWith('/api/bookings/')) {
      const id = pathname.split('/')[3];
      const booking = db.bookings.find((item: any) => item.id === id || item.reference === id);
      const notes = db.notes.filter((n: any) => n.bookingId === booking?.id);
      if (method === 'PATCH') {
        if (booking) {
          Object.assign(booking, body);
          saveLocalDB(db);
          return booking;
        }
      }
      return { booking, notes };
    }

    if (pathname === '/api/manual-booking') {
      const pkg = db.roomPackages.find((p: any) => p.id === body.roomPackageId) || db.roomPackages[0];
      const nights = getDatesInRange(body.checkIn, body.checkOut).length;
      const refNumber = `PPV-MAN-${new Date().getFullYear()}-${String(db.bookings.length + 1).padStart(5, '0')}`;
      const newB = {
        id: 'bk-man-' + Date.now(),
        reference: refNumber,
        guestName: body.guestName || 'Manual Booking',
        whatsapp: body.whatsapp || '0123456789',
        adults: 2,
        children: 0,
        roomPackageId: pkg.id,
        roomPackageName: pkg.name,
        roomsCount: pkg.rooms,
        checkIn: body.checkIn,
        checkOut: body.checkOut,
        nightsCount: nights,
        ratePerNight: pkg.ratePerNight,
        accommodationTotal: nights * pkg.ratePerNight,
        securityDeposit: db.settings.securityDeposit,
        totalDueNow: 0,
        accommodationBalance: 0,
        specialRequest: body.notes || 'Tempahan manual',
        status: 'Confirmed',
        paymentStatus: { deposit: 'Verified', balance: 'Verified', refund: 'Pending' },
        createdAt: new Date().toISOString(),
        isManual: true
      };
      db.bookings.push(newB);
      saveLocalDB(db);
      return newB;
    }

    if (pathname === '/api/block-dates') {
      if (method === 'POST') {
        const dates = getDatesInRange(body.checkIn, body.checkOut);
        dates.forEach((d: string) => {
          db.reservationDays.push({ date: d, bookingId: 'BLOCK-' + Date.now(), type: 'block', reason: body.reason || 'Maintenance' });
        });
        saveLocalDB(db);
        return { success: true };
      }
    }

    if (pathname === '/api/notes') {
      if (method === 'POST') {
        const newNote = { id: 'note-' + Date.now(), type: body.type || 'journal', ...body, status: 'Open', createdAt: new Date().toISOString() };
        db.notes.unshift(newNote);
        saveLocalDB(db);
        return newNote;
      }
      return db.notes;
    }

    if (pathname.startsWith('/api/notes/')) {
      const id = pathname.split('/')[3];
      if (method === 'DELETE') {
        db.notes = db.notes.filter((n: any) => n.id !== id);
        saveLocalDB(db);
        return { success: true };
      }
    }

    if (pathname === '/api/reports') {
      let totalAccommodationRevenue = 0;
      let totalDepositsCollected = 0;
      let outstandingBalance = 0;
      db.bookings.forEach((b: any) => {
        if (['Confirmed', 'Checked In', 'Completed'].includes(b.status)) {
          totalAccommodationRevenue += b.accommodationTotal;
          totalDepositsCollected += b.securityDeposit;
          if (b.paymentStatus.balance !== 'Verified') outstandingBalance += b.accommodationBalance;
        }
      });
      return {
        totalBookings: db.bookings.length,
        confirmedBookingsCount: db.bookings.filter((b: any) => ['Confirmed', 'Checked In', 'Completed'].includes(b.status)).length,
        totalAccommodationRevenue,
        totalDepositsCollected,
        outstandingBalance,
        auditLogs: db.auditLogs.slice(0, 50)
      };
    }

    if (pathname === '/api/audit-logs') {
      return db.auditLogs;
    }

    throw new Error('Endpoint not found');
  }
}
