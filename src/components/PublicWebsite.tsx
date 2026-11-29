/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Waves, Bed, Wind, Tv, Utensils, Shirt, Sparkles, Car, 
  MapPin, Phone, MessageSquare, ShieldCheck, Check, Calendar as CalendarIcon, 
  Lock, X, ChevronRight, Menu
} from 'lucide-react';
import BookingModal from './BookingModal';

interface PublicWebsiteProps {
  onOpenAdmin: () => void;
}

export default function PublicWebsite({ onOpenAdmin }: PublicWebsiteProps) {
  const [settings, setSettings] = useState<any>({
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
  });

  const [roomPackages, setRoomPackages] = useState<any[]>([
    { id: "pkg-1", name: "1 Bilik", rooms: 1, ratePerNight: 150, description: "Sesuai untuk pasangan atau keluarga kecil (1 bilik berhawa dingin).", active: true },
    { id: "pkg-2", name: "2 Bilik", rooms: 2, ratePerNight: 250, description: "Sesuai untuk keluarga sederhana (2 bilik berhawa dingin).", active: true },
    { id: "pkg-3", name: "3 Bilik", rooms: 3, ratePerNight: 300, description: "Sesuai untuk rombongan keluarga (3 bilik berhawa dingin).", active: true },
    { id: "pkg-4", name: "4 Bilik (Seluruh Villa)", rooms: 4, ratePerNight: 400, description: "Eksklusif seluruh villa untuk privasi penuh keluarga besar.", active: true }
  ]);

  const [gallery, setGallery] = useState<any[]>([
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
  ]);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [activeLightboxImage, setActiveLightboxImage] = useState<string | null>(null);
  const [adminPinModal, setAdminPinModal] = useState(false);
  const [adminPin, setAdminPin] = useState('');

  useEffect(() => {
    fetch('/api/settings').then(res => res.json()).then(setSettings).catch(console.error);
    fetch('/api/room-packages').then(res => res.json()).then(setRoomPackages).catch(console.error);
    fetch('/api/gallery').then(res => res.json()).then(setGallery).catch(console.error);
  }, []);

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPin === '1234' || adminPin === 'admin') {
      onOpenAdmin();
    } else {
      alert('PIN Admin tidak sah. (Cuba: 1234)');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5ED] text-stone-900 font-sans selection:bg-[#173B2F] selection:text-[#F7F5ED]">
      {/* Top Bar Contract: Brand title — 4-5 nav links — 1 primary action */}
      <header className="sticky top-0 z-40 bg-[#F7F5ED]/90 backdrop-blur-md border-b border-stone-200 px-6 lg:px-12 py-4 flex items-center justify-between gap-8">
        <a href="#" className="font-serif text-xl font-bold tracking-tight text-[#173B2F] whitespace-nowrap shrink-0">
          Padi Padi Villa
        </a>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-700">
          <a href="#galeri" className="hover:text-[#173B2F] transition-colors whitespace-nowrap shrink-0">Galeri</a>
          <a href="#kemudahan" className="hover:text-[#173B2F] transition-colors whitespace-nowrap shrink-0">Kemudahan</a>
          <a href="#pakej" className="hover:text-[#173B2F] transition-colors whitespace-nowrap shrink-0">Pakej & Harga</a>
          <a href="#lokasi" className="hover:text-[#173B2F] transition-colors whitespace-nowrap shrink-0">Lokasi</a>
          <a href="#faq" className="hover:text-[#173B2F] transition-colors whitespace-nowrap shrink-0">Soalan Lazim</a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setIsBookingOpen(true)}
            className="px-5 py-2.5 bg-[#173B2F] hover:bg-[#122e24] text-[#F7F5ED] rounded-xl text-xs font-semibold transition-colors shadow-sm whitespace-nowrap shrink-0"
          >
            Semak Tarikh & Tempah
          </button>
          <button
            onClick={() => setAdminPinModal(true)}
            className="p-2 text-stone-500 hover:text-[#173B2F] rounded-lg transition-colors"
            title="Log Masuk Pemilik"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center px-6 lg:px-12 py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={settings.heroImage} 
            alt="Padi Padi Villa Pool" 
            className="w-full h-full object-cover brightness-[0.85]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/20" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6 text-white">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium tracking-wide">
            <MapPin className="w-3.5 h-3.5 text-[#C5A66A]" />
            <span>Alor Setar, Kedah, Malaysia</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-balance">
            {settings.villaName}
          </h1>

          <p className="text-lg sm:text-xl text-stone-200 max-w-2xl mx-auto font-light leading-relaxed">
            {settings.tagline}
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-6">
            <button
              onClick={() => setIsBookingOpen(true)}
              className="px-8 py-4 bg-[#C5A66A] hover:bg-[#b09156] text-[#173B2F] rounded-xl font-bold text-sm transition-all shadow-xl hover:scale-105"
            >
              Semak Tarikh & Tempah Sekarang
            </button>
            <a
              href="https://wa.me/60124364606?text=Hai%20Hj%20Ali,%20saya%20berminat%20nak%20tanya%20tentang%20Padi%20Padi%20Villa."
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/30 rounded-xl font-semibold text-sm transition-all flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              WhatsApp Hj Ali (012-4364606)
            </a>
          </div>
        </div>
      </section>

      {/* Highlights Bar */}
      <section className="bg-[#173B2F] text-[#F7F5ED] py-8 px-6 lg:px-12">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <p className="font-serif text-2xl lg:text-3xl font-bold text-[#C5A66A]">4 Bilik & 5 Bilik Air</p>
            <p className="text-xs text-stone-300">Penyaman udara penuh</p>
          </div>
          <div className="space-y-1">
            <p className="font-serif text-2xl lg:text-3xl font-bold text-[#C5A66A]">Kolam Renang</p>
            <p className="text-xs text-stone-300">Dewasa & Kanak-kanak</p>
          </div>
          <div className="space-y-1">
            <p className="font-serif text-2xl lg:text-3xl font-bold text-[#C5A66A]">Sawah Padi</p>
            <p className="text-xs text-stone-300">Pemandangan desa tenang</p>
          </div>
          <div className="space-y-1">
            <p className="font-serif text-2xl lg:text-3xl font-bold text-[#C5A66A]">RM150 - RM400</p>
            <p className="text-xs text-stone-300">Kadar bajet semalaman</p>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="galeri" className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-16">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#173B2F]">Suasana & Interior</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Galeri Foto Padi Padi Villa</h2>
          <p className="text-sm text-stone-600 max-w-xl mx-auto">Terokai keindahan villa, kolam renang persendirian, bilik tidur selesa dan pemandangan sawah padi di Alor Setar.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {gallery.slice(0, 9).map(img => (
            <div 
              key={img.id}
              onClick={() => setActiveLightboxImage(img.url)}
              className="cursor-pointer group relative rounded-2xl overflow-hidden aspect-[4/3] bg-stone-200 shadow-md hover:shadow-xl transition-all"
            >
              <img src={img.url} alt={img.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end text-white">
                <p className="font-serif font-bold text-base">{img.caption}</p>
                <p className="text-xs text-[#C5A66A]">{img.category}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Amenities Section */}
      <section id="kemudahan" className="py-24 px-6 lg:px-12 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-3 mb-16">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#173B2F]">Fasiliti Lengkap</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Kemudahan & Keistimewaan</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {settings.amenities.map((amenity: any, idx: number) => (
              <div key={idx} className="p-6 rounded-2xl bg-[#F7F5ED] border border-stone-200 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#173B2F] text-white flex items-center justify-center font-bold">
                  {idx + 1}
                </div>
                <h3 className="font-serif font-bold text-lg text-stone-900">{amenity.name}</h3>
                <p className="text-xs text-stone-600">Disediakan khas untuk keselesaan anda sepanjang penginapan di villa kami.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Room Packages Section */}
      <section id="pakej" className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-16">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#173B2F]">Pilihan Pakej</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Kadar Harga Pakej Bilik</h2>
          <p className="text-sm text-stone-600 max-w-xl mx-auto">Satu kumpulan sahaja menyewa villa pada satu masa untuk privasi maksimum.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {roomPackages.map(pkg => (
            <div key={pkg.id} className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#173B2F]/10 text-[#173B2F]">{pkg.rooms} Bilik</span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-stone-900">{pkg.name}</h3>
                <p className="text-xs text-stone-600">{pkg.description}</p>
                <div className="pt-4 border-t border-stone-100">
                  <span className="text-3xl font-serif font-bold text-[#173B2F]">RM {pkg.ratePerNight}</span>
                  <span className="text-xs text-stone-500"> / malam</span>
                </div>
              </div>

              <button
                onClick={() => setIsBookingOpen(true)}
                className="mt-8 w-full py-3 bg-[#173B2F] hover:bg-[#122e24] text-white rounded-xl text-xs font-semibold transition-colors"
              >
                Pilih & Tempah
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Location & Nearby */}
      <section id="lokasi" className="py-24 px-6 lg:px-12 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#173B2F]">Lokasi Strategik</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Terletak di Alor Setar, Kedah</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Padi Padi Villa terletak berhampiran dengan pelbagai kemudahan bandar utama serta tarikan popular Kedah.
            </p>

            <div className="space-y-4 pt-2">
              {settings.nearby.map((place: any, idx: number) => (
                <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-[#F7F5ED] border border-stone-200">
                  <div className="w-8 h-8 rounded-full bg-[#C5A66A]/20 text-[#173B2F] flex items-center justify-center font-bold text-xs shrink-0">
                    {place.distance}
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-stone-900 text-sm">{place.name}</h4>
                    <p className="text-xs text-stone-600 mt-0.5">{place.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden shadow-xl border border-stone-200 aspect-[4/3] bg-stone-200 relative">
            <img src={settings.heroImage} alt="Padi Padi Villa surroundings" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-6 text-white">
              <div>
                <p className="font-serif font-bold text-lg">Padi Padi Villa Alor Setar</p>
                <p className="text-xs text-stone-300">Suasana kampung tenang dikelilingi sawah hijau</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ & Rules Section */}
      <section id="faq" className="py-24 px-6 lg:px-12 max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#173B2F]">Maklumat Penting</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">Peraturan & Soalan Lazim</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-xl text-[#173B2F]">Peraturan Rumah (House Rules)</h3>
            <ul className="space-y-3 text-sm text-stone-600">
              {settings.rules.map((rule: string, idx: number) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C5A66A] mt-2 shrink-0" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-xl text-[#173B2F]">Soalan Lazim (FAQ)</h3>
            <div className="space-y-4 text-sm">
              {settings.faqs.map((faq: any, idx: number) => (
                <div key={idx} className="space-y-1">
                  <p className="font-bold text-stone-900">{faq.q}</p>
                  <p className="text-xs text-stone-600">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#173B2F] text-[#F7F5ED] py-16 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-bold text-[#C5A66A]">{settings.villaName}</h3>
            <p className="text-xs text-stone-300 leading-relaxed">
              {settings.description}
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="font-serif font-bold text-base text-[#C5A66A]">Hubungi Kami</h4>
            <div className="text-xs space-y-2 text-stone-300">
              <p><strong>HJ ALI:</strong> {settings.contactHjAli}</p>
              <p><strong>PUAN ZALEHA:</strong> {settings.contactPuanZaleha}</p>
              <p><strong>Bank:</strong> {settings.bankName} ({settings.accountNumber})</p>
              <p><strong>Nama Akaun:</strong> {settings.accountName}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-serif font-bold text-base text-[#C5A66A]">Akses Pantas</h4>
            <div className="flex flex-col space-y-2 text-xs text-stone-300">
              <button onClick={() => setIsBookingOpen(true)} className="text-left hover:text-white">Semak Tarikh & Tempah</button>
              <button onClick={() => setAdminPinModal(true)} className="text-left hover:text-white flex items-center gap-1">
                <Lock className="w-3 h-3" /> Log Masuk Pemilik / Admin
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-white/10 mt-12 pt-8 text-center text-xs text-stone-400">
          <p>© {new Date().getFullYear()} {settings.villaName} — Alor Setar, Kedah. Hak Cipta Terpelihara.</p>
        </div>
      </footer>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        roomPackages={roomPackages}
        settings={settings}
        onBookingSuccess={(booking) => {
          console.log('Booking successful:', booking);
        }}
      />

      {/* Lightbox Modal */}
      {activeLightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setActiveLightboxImage(null)}>
          <div className="relative max-w-5xl max-h-[90vh]">
            <img src={activeLightboxImage} alt="Lightbox preview" className="max-w-full max-h-[85vh] object-contain rounded-xl" />
            <button className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* Admin PIN Login Modal */}
      {adminPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form onSubmit={handleAdminLoginSubmit} className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 text-stone-900">
            <h3 className="font-serif font-bold text-lg">Log Masuk Pemilik Villa</h3>
            <p className="text-xs text-stone-500">Sila masukkan PIN admin keselamatan untuk mengakses papan pemuka.</p>
            <input
              type="password"
              placeholder="Masukkan PIN (cth: 1234)"
              value={adminPin}
              onChange={e => setAdminPin(e.target.value)}
              required
              autoFocus
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdminPinModal(false)}
                className="px-4 py-2 bg-stone-200 text-stone-700 rounded-xl text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#173B2F] text-white rounded-xl text-xs font-semibold"
              >
                Log Masuk
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
