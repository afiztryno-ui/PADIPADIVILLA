/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Calendar as CalendarIcon, ClipboardList, Wallet, 
  FileText, Users, Image as ImageIcon, Settings as SettingsIcon, 
  BarChart3, ShieldCheck, CheckCircle2, XCircle, AlertTriangle, 
  Plus, Search, Filter, Phone, MessageSquare, Download, LogOut, Pin, Clock, Check, Trash2
} from 'lucide-react';
import ReceiptModal from './ReceiptModal';

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'bookings' | 'payments' | 'notes' | 'customers' | 'gallery' | 'pricing' | 'reports' | 'settings'>('overview');
  
  const [bookings, setBookings] = useState<any[]>([]);
  const [roomPackages, setRoomPackages] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [notes, setNotes] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [reports, setReports] = useState<any>({});
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [selectedBookingNotes, setSelectedBookingNotes] = useState<any[]>([]);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  // Filters & Search
  const [bookingSearch, setBookingSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // New Note Modal / Form
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteBody, setNewNoteBody] = useState('');
  const [newNoteCategory, setNewNoteCategory] = useState('General');
  const [newNotePriority, setNewNotePriority] = useState('Normal');
  const [newNoteDueDate, setNewNoteDueDate] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  // Manual Booking Modal
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualWhatsapp, setManualWhatsapp] = useState('');
  const [manualPkgId, setManualPkgId] = useState('');
  const [manualCheckIn, setManualCheckIn] = useState('');
  const [manualCheckOut, setManualCheckOut] = useState('');
  const [manualNotes, setManualNotes] = useState('');

  // Block Dates Modal
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [blockCheckIn, setBlockCheckIn] = useState('');
  const [blockCheckOut, setBlockCheckOut] = useState('');
  const [blockReason, setBlockReason] = useState('');

  const loadAllData = () => {
    fetch('/api/bookings').then(res => res.json()).then(setBookings).catch(console.error);
    fetch('/api/room-packages').then(res => res.json()).then(data => {
      setRoomPackages(data);
      if (data.length > 0 && !manualPkgId) setManualPkgId(data[0].id);
    }).catch(console.error);
    fetch('/api/settings').then(res => res.json()).then(setSettings).catch(console.error);
    fetch('/api/notes').then(res => res.json()).then(setNotes).catch(console.error);
    fetch('/api/gallery').then(res => res.json()).then(setGallery).catch(console.error);
    fetch('/api/reports').then(res => res.json()).then(setReports).catch(console.error);
    fetch('/api/audit-logs').then(res => res.json()).then(setAuditLogs).catch(console.error);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleVerifyDeposit = async (id: string) => {
    const res = await fetch(`/api/bookings/${id}/verify-deposit`, { method: 'POST' });
    if (res.ok) {
      loadAllData();
      if (selectedBooking) handleSelectBooking(selectedBooking.id);
    }
  };

  const handleRejectProof = async (id: string) => {
    const reason = prompt('Sebab penolakan resit:', 'Resit tidak jelas atau bayaran tidak diterima.');
    if (!reason) return;
    const res = await fetch(`/api/bookings/${id}/reject-proof`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    });
    if (res.ok) {
      loadAllData();
      if (selectedBooking) handleSelectBooking(selectedBooking.id);
    }
  };

  const handleVerifyBalance = async (id: string) => {
    const res = await fetch(`/api/bookings/${id}/verify-balance`, { method: 'POST' });
    if (res.ok) {
      loadAllData();
      if (selectedBooking) handleSelectBooking(selectedBooking.id);
    }
  };

  const handleRefundDeposit = async (id: string) => {
    const res = await fetch(`/api/bookings/${id}/refund`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 100 })
    });
    if (res.ok) {
      loadAllData();
      if (selectedBooking) handleSelectBooking(selectedBooking.id);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      loadAllData();
      if (selectedBooking) handleSelectBooking(selectedBooking.id);
    }
  };

  const handleSelectBooking = (id: string) => {
    fetch(`/api/bookings/${id}`)
      .then(res => res.json())
      .then(data => {
        setSelectedBooking(data.booking);
        setSelectedBookingNotes(data.notes || []);
      })
      .catch(console.error);
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle || !newNoteBody) return;
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'journal',
        title: newNoteTitle,
        body: newNoteBody,
        category: newNoteCategory,
        priority: newNotePriority,
        dueDate: newNoteDueDate || undefined,
        author: 'Admin'
      })
    });
    if (res.ok) {
      setNewNoteTitle('');
      setNewNoteBody('');
      setIsAddingNote(false);
      loadAllData();
    }
  };

  const handleCreateBookingNote = async (bookingId: string, title: string, body: string, priority: string) => {
    if (!title || !body) return;
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'booking',
        bookingId,
        title,
        body,
        category: 'Booking',
        priority: priority || 'Normal',
        author: 'Admin'
      })
    });
    if (res.ok) {
      handleSelectBooking(bookingId);
      loadAllData();
    }
  };

  const handleManualBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/manual-booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestName: manualName,
        whatsapp: manualWhatsapp,
        roomPackageId: manualPkgId,
        checkIn: manualCheckIn,
        checkOut: manualCheckOut,
        notes: manualNotes
      })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Gagal membuat tempahan manual');
    } else {
      setIsManualModalOpen(false);
      setManualName('');
      setManualWhatsapp('');
      setManualCheckIn('');
      setManualCheckOut('');
      loadAllData();
    }
  };

  const handleBlockDatesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/block-dates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        checkIn: blockCheckIn,
        checkOut: blockCheckOut,
        reason: blockReason
      })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Gagal menyekat tarikh');
    } else {
      setIsBlockModalOpen(false);
      setBlockCheckIn('');
      setBlockCheckOut('');
      setBlockReason('');
      loadAllData();
    }
  };

  // Stats calculations
  const pendingReceipts = bookings.filter(b => b.status === 'Receipt Submitted');
  const confirmedBookings = bookings.filter(b => b.status === 'Confirmed' || b.status === 'Checked In');
  const urgentNotes = notes.filter(n => n.status === 'Open' && (n.priority === 'High' || n.priority === 'Urgent'));

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 flex flex-col md:flex-row text-stone-900 dark:text-stone-100 font-sans">
      {/* Sidebar (Desktop) */}
      <aside className="w-full md:w-64 bg-[#173B2F] text-[#F7F5ED] flex flex-col shrink-0">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-xl font-serif font-bold text-[#C5A66A]">Padi Padi Villa</h1>
          <p className="text-xs text-stone-300 mt-1">Sistem Pengurusan Admin</p>
        </div>

        <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
          {[
            { id: 'overview', label: 'Ringkasan (Overview)', icon: LayoutDashboard },
            { id: 'calendar', label: 'Kalendar Tempahan', icon: CalendarIcon },
            { id: 'bookings', label: 'Senarai Tempahan', icon: ClipboardList },
            { id: 'payments', label: 'Pembayaran & Resit', icon: Wallet },
            { id: 'notes', label: 'Catatan & Villa Journal', icon: FileText },
            { id: 'customers', label: 'Pelanggan', icon: Users },
            { id: 'gallery', label: 'Galeri & Media', icon: ImageIcon },
            { id: 'pricing', label: 'Pakej & Harga', icon: BarChart3 },
            { id: 'reports', label: 'Laporan Kewangan', icon: ShieldCheck },
            { id: 'settings', label: 'Tetapan Homestay', icon: SettingsIcon },
          ].map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  active 
                    ? 'bg-[#C5A66A] text-[#173B2F] font-bold shadow-md' 
                    : 'text-stone-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-200 hover:text-white text-xs font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Log Keluar Admin
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 px-8 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100 capitalize">
              {activeTab === 'overview' && 'Ringkasan Operasi & Tindakan'}
              {activeTab === 'calendar' && 'Kalendar Okupansi Villa'}
              {activeTab === 'bookings' && 'Pengurusan Tempahan'}
              {activeTab === 'payments' && 'Inbox Pembayaran & Pengesahan Resit'}
              {activeTab === 'notes' && 'Villa Journal & Catatan Operasi'}
              {activeTab === 'customers' && 'Direktori Pelanggan'}
              {activeTab === 'gallery' && 'Pengurusan Galeri Foto'}
              {activeTab === 'pricing' && 'Kadar Harga & Pakej Bilik'}
              {activeTab === 'reports' && 'Laporan & Audit Kewangan'}
              {activeTab === 'settings' && 'Tetapan & Polisi Homestay'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsManualModalOpen(true)}
              className="px-3.5 py-2 bg-[#173B2F] text-white rounded-xl text-xs font-semibold hover:bg-[#122e24] transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Tempahan Manual
            </button>
            <button
              onClick={() => setIsBlockModalOpen(true)}
              className="px-3.5 py-2 bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 rounded-xl text-xs font-semibold hover:bg-stone-300 transition-colors"
            >
              Sekat Tarikh
            </button>
          </div>
        </header>

        {/* Dynamic Tab Contents */}
        <div className="p-8 space-y-8 flex-1">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Urgent & Overdue Notes Panel */}
              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-6 h-6 text-amber-600" />
                    <div>
                      <h3 className="font-serif font-bold text-amber-900 dark:text-amber-200">Catatan & Tindakan Penting (Catatan & Tindakan)</h3>
                      <p className="text-xs text-amber-700 dark:text-amber-400">Tugasan mendesak yang memerlukan perhatian segera</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('notes')}
                    className="text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline"
                  >
                    Lihat Semua Catatan →
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {urgentNotes.length === 0 ? (
                    <p className="text-sm text-stone-500 italic">Tiada catatan mendesak buat masa ini.</p>
                  ) : (
                    urgentNotes.slice(0, 4).map(note => (
                      <div key={note.id} className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-amber-200 dark:border-amber-900/40 shadow-sm flex flex-col justify-between">
                        <div>
                          <div className="flex justify-items-start justify-between items-center mb-1">
                            <span className="font-semibold text-stone-900 dark:text-stone-100 text-sm">{note.title}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-bold">{note.priority}</span>
                          </div>
                          <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2">{note.body}</p>
                        </div>
                        <div className="mt-3 pt-3 border-t border-stone-100 dark:border-stone-800 flex justify-between items-center text-xs text-stone-500">
                          <span>Kategori: {note.category}</span>
                          <span>Oleh: {note.author}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
                  <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Resit Menunggu Semakan</p>
                  <p className="text-3xl font-serif font-bold text-amber-600 mt-2">{pendingReceipts.length}</p>
                  <p className="text-xs text-stone-400 mt-1">Perlukan pengesahan bank</p>
                </div>
                <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
                  <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Tempahan Sah / Aktif</p>
                  <p className="text-3xl font-serif font-bold text-[#173B2F] dark:text-[#C5A66A] mt-2">{confirmedBookings.length}</p>
                  <p className="text-xs text-stone-400 mt-1">Dijadualkan menginap</p>
                </div>
                <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
                  <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Jumlah Pendapatan (RM)</p>
                  <p className="text-3xl font-serif font-bold text-emerald-600 mt-2">RM {reports.totalAccommodationRevenue || 0}</p>
                  <p className="text-xs text-stone-400 mt-1">Hasil penginapan disahkan</p>
                </div>
                <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
                  <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Jumlah Tempahan Keseluruhan</p>
                  <p className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 mt-2">{bookings.length}</p>
                  <p className="text-xs text-stone-400 mt-1">Direkodkan dalam sistem</p>
                </div>
              </div>

              {/* Recent Activity Feed */}
              <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm">
                <h3 className="font-serif font-bold text-lg mb-4">Aktiviti & Audit Log Terkini</h3>
                <div className="space-y-4">
                  {auditLogs.slice(0, 6).map((log: any) => (
                    <div key={log.id} className="flex items-start gap-4 pb-3 border-b border-stone-100 dark:border-stone-800 last:border-none">
                      <div className="w-8 h-8 rounded-full bg-[#173B2F]/10 text-[#173B2F] dark:text-[#C5A66A] flex items-center justify-center font-bold text-xs shrink-0">
                        {log.user[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="text-xs font-bold text-stone-900 dark:text-stone-100">{log.action}</p>
                          <span className="text-[10px] text-stone-400">{new Date(log.timestamp).toLocaleString('ms-MY')}</span>
                        </div>
                        <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">{log.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="space-y-6">
              {/* Filter bar */}
              <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Cari rujukan, nama tetamu, telefon..."
                    value={bookingSearch}
                    onChange={e => setBookingSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
                  {['All', 'Awaiting Deposit', 'Receipt Submitted', 'Confirmed', 'Checked In', 'Completed', 'Cancelled'].map(status => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                        statusFilter === status 
                          ? 'bg-[#173B2F] text-white' 
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bookings Table / Grid */}
              <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-stone-50 dark:bg-stone-800 text-stone-500 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="px-6 py-3">Rujukan</th>
                        <th className="px-6 py-3">Tetamu</th>
                        <th className="px-6 py-3">Pakej & Tarikh</th>
                        <th className="px-6 py-3">Jumlah (RM)</th>
                        <th className="px-6 py-3">Status Tempahan</th>
                        <th className="px-6 py-3">Deposit & Baki</th>
                        <th className="px-6 py-3 text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                      {bookings
                        .filter(b => {
                          if (statusFilter !== 'All' && b.status !== statusFilter) return false;
                          if (bookingSearch && !b.reference.toLowerCase().includes(bookingSearch.toLowerCase()) && !b.guestName.toLowerCase().includes(bookingSearch.toLowerCase()) && !b.whatsapp.includes(bookingSearch)) return false;
                          return true;
                        })
                        .map(b => (
                          <tr key={b.id} className="hover:bg-stone-50 dark:hover:bg-stone-800/50">
                            <td className="px-6 py-4 font-mono font-bold text-[#173B2F] dark:text-[#C5A66A]">{b.reference}</td>
                            <td className="px-6 py-4">
                              <p className="font-semibold text-stone-900 dark:text-stone-100">{b.guestName}</p>
                              <p className="text-xs text-stone-500">{b.whatsapp}</p>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-medium">{b.roomPackageName}</p>
                              <p className="text-xs text-stone-500">{b.checkIn} → {b.checkOut} ({b.nightsCount}m)</p>
                            </td>
                            <td className="px-6 py-4 font-mono font-bold">RM {b.accommodationTotal}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                                b.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                                b.status === 'Receipt Submitted' ? 'bg-amber-100 text-amber-800' :
                                b.status === 'Checked In' ? 'bg-blue-100 text-blue-800' :
                                b.status === 'Completed' ? 'bg-stone-200 text-stone-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {b.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs space-y-0.5">
                              <p>Deposit: <span className="font-bold">{b.paymentStatus.deposit}</span></p>
                              <p>Baki: <span className="font-bold">{b.paymentStatus.balance}</span></p>
                            </td>
                            <td className="px-6 py-4 text-right space-x-2">
                              <button
                                onClick={() => handleSelectBooking(b.id)}
                                className="px-3 py-1.5 bg-[#173B2F] text-white rounded-lg text-xs font-semibold hover:bg-[#122e24]"
                              >
                                Terperinci
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm">
                <h3 className="font-serif font-bold text-lg mb-4">Inbox Resit & Bukti Bayaran Menunggu Pengesahan</h3>
                <div className="space-y-4">
                  {bookings.filter(b => b.proofFile && b.paymentStatus.deposit === 'Proof Submitted').length === 0 ? (
                    <p className="text-sm text-stone-500 py-8 text-center">Tiada bukti pembayaran baru menunggu pengesahan.</p>
                  ) : (
                    bookings.filter(b => b.proofFile && b.paymentStatus.deposit === 'Proof Submitted').map(b => (
                      <div key={b.id} className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="space-y-1">
                          <span className="font-mono font-bold text-[#173B2F] dark:text-[#C5A66A]">{b.reference}</span>
                          <h4 className="font-bold text-stone-900 dark:text-stone-100">{b.guestName} ({b.whatsapp})</h4>
                          <p className="text-xs text-stone-500">Tarikh Menginap: {b.checkIn} hingga {b.checkOut} ({b.nightsCount} malam)</p>
                          <p className="text-xs text-stone-500">Jumlah Deposit: <strong className="text-stone-800 dark:text-stone-200">RM {b.securityDeposit}</strong></p>
                        </div>

                        <div className="flex items-center gap-4">
                          {b.proofFile && (
                            <a
                              href={b.proofFile}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 bg-stone-200 dark:bg-stone-700 hover:bg-stone-300 text-stone-800 dark:text-stone-200 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                            >
                              <FileText className="w-4 h-4" />
                              Lihat Resit
                            </a>
                          )}
                          <button
                            onClick={() => handleVerifyDeposit(b.id)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                          >
                            <Check className="w-4 h-4" />
                            Sah Deposit (Confirmed)
                          </button>
                          <button
                            onClick={() => handleRejectProof(b.id)}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold"
                          >
                            Tolak
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-serif font-bold text-lg">Villa Journal & Catatan Operasi</h3>
                <button
                  onClick={() => setIsAddingNote(!isAddingNote)}
                  className="px-4 py-2 bg-[#173B2F] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Catatan Baru
                </button>
              </div>

              {isAddingNote && (
                <form onSubmit={handleCreateNote} className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-4 shadow-sm">
                  <h4 className="font-serif font-bold">Catatan Villa Baru</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Tajuk Catatan"
                      value={newNoteTitle}
                      onChange={e => setNewNoteTitle(e.target.value)}
                      required
                      className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                    />
                    <select
                      value={newNoteCategory}
                      onChange={e => setNewNoteCategory(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                    >
                      <option value="Maintenance">Maintenance</option>
                      <option value="Cleaning">Cleaning</option>
                      <option value="Payment">Payment</option>
                      <option value="Customer Request">Customer Request</option>
                      <option value="Supplies">Supplies</option>
                      <option value="General">General</option>
                    </select>
                    <select
                      value={newNotePriority}
                      onChange={e => setNewNotePriority(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                    >
                      <option value="Low">Low</option>
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Kandungan catatan..."
                    value={newNoteBody}
                    onChange={e => setNewNoteBody(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingNote(false)}
                      className="px-4 py-2 bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-xl text-xs font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#173B2F] text-white rounded-xl text-xs font-semibold"
                    >
                      Simpan Catatan
                    </button>
                  </div>
                </form>
              )}

              {/* Notes Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {notes.map(note => (
                  <div key={note.id} className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          note.priority === 'Urgent' ? 'bg-red-100 text-red-800' :
                          note.priority === 'High' ? 'bg-amber-100 text-amber-800' :
                          'bg-stone-100 text-stone-800'
                        }`}>
                          {note.priority}
                        </span>
                        <span className="text-xs text-stone-400">{note.category}</span>
                      </div>
                      <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 mb-1">{note.title}</h4>
                      <p className="text-xs text-stone-600 dark:text-stone-400 whitespace-pre-wrap">{note.body}</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 flex justify-between items-center text-xs text-stone-500">
                      <span>Oleh: {note.author}</span>
                      <button
                        onClick={async () => {
                          await fetch(`/api/notes/${note.id}`, { method: 'DELETE' });
                          loadAllData();
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm space-y-6">
                <h3 className="font-serif font-bold text-lg">Kadar Harga Pakej Bilik (Editable)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {roomPackages.map(pkg => (
                    <div key={pkg.id} className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-serif font-bold text-base">{pkg.name}</h4>
                          <p className="text-xs text-stone-500">{pkg.description}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">{pkg.rooms} Bilik</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="text-xs font-semibold text-stone-600 dark:text-stone-400">Kadar / Malam (RM):</label>
                        <input
                          type="number"
                          value={pkg.ratePerNight}
                          onChange={async (e) => {
                            const val = Number(e.target.value);
                            await fetch(`/api/room-packages/${pkg.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ ratePerNight: val })
                            });
                            loadAllData();
                          }}
                          className="w-32 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-mono font-bold bg-white dark:bg-stone-900"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm space-y-6">
                <h3 className="font-serif font-bold text-lg">Tetapan Homestay & Bank</h3>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/settings', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(settings)
                  });
                  if (res.ok) alert('Tetapan berjaya dikemaskini!');
                  loadAllData();
                }} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 mb-1">Nama Villa</label>
                      <input
                        type="text"
                        value={settings.villaName || ''}
                        onChange={e => setSettings({ ...settings, villaName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 mb-1">Lokasi</label>
                      <input
                        type="text"
                        value={settings.location || ''}
                        onChange={e => setSettings({ ...settings, location: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 mb-1">Nama Bank</label>
                      <input
                        type="text"
                        value={settings.bankName || ''}
                        onChange={e => setSettings({ ...settings, bankName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 mb-1">Nama Pemegang Akaun</label>
                      <input
                        type="text"
                        value={settings.accountName || ''}
                        onChange={e => setSettings({ ...settings, accountName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 mb-1">No. Akaun Bank</label>
                      <input
                        type="text"
                        value={settings.accountNumber || ''}
                        onChange={e => setSettings({ ...settings, accountNumber: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 mb-1">Deposit Keselamatan (RM)</label>
                      <input
                        type="number"
                        value={settings.securityDeposit || 100}
                        onChange={e => setSettings({ ...settings, securityDeposit: Number(e.target.value) })}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800 font-mono"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="py-3 px-6 bg-[#173B2F] text-white rounded-xl text-sm font-semibold hover:bg-[#122e24]"
                  >
                    Simpan Perubahan Tetapan
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm space-y-4">
              <h3 className="font-serif font-bold text-lg">Kalendar Okupansi & Tempahan</h3>
              <p className="text-xs text-stone-500">Semua tempahan sah dan tarikh sekat dipaparkan secara automatik.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                {bookings.filter(b => b.status !== 'Cancelled' && b.status !== 'Rejected').map(b => (
                  <div key={b.id} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50">
                    <p className="font-mono font-bold text-[#173B2F] dark:text-[#C5A66A]">{b.reference}</p>
                    <p className="font-bold text-sm mt-1">{b.guestName}</p>
                    <p className="text-xs text-stone-500 mt-0.5">{b.checkIn} hingga {b.checkOut}</p>
                    <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">{b.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm space-y-6">
              <h3 className="font-serif font-bold text-lg">Laporan Kewangan & Pendapatan</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="p-5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                  <p className="text-xs text-stone-500 uppercase">Jumlah Hasil Penginapan</p>
                  <p className="text-2xl font-serif font-bold text-[#173B2F] dark:text-[#C5A66A] mt-1">RM {reports.totalAccommodationRevenue || 0}</p>
                </div>
                <div className="p-5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                  <p className="text-xs text-stone-500 uppercase">Deposit Terkumpul (RM100)</p>
                  <p className="text-2xl font-serif font-bold text-emerald-600 mt-1">RM {reports.totalDepositsCollected || 0}</p>
                </div>
                <div className="p-5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                  <p className="text-xs text-stone-500 uppercase">Baki Belum Dijelaskan</p>
                  <p className="text-2xl font-serif font-bold text-amber-600 mt-1">RM {reports.outstandingBalance || 0}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm space-y-6">
              <h3 className="font-serif font-bold text-lg">Galeri Foto & Media Villa ({gallery.length} foto)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {gallery.map(img => (
                  <div key={img.id} className="relative group rounded-xl overflow-hidden aspect-square border border-stone-200 dark:border-stone-800 bg-stone-100">
                    <img src={img.url} alt={img.caption} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end text-white text-xs">
                      <p className="font-semibold truncate">{img.caption}</p>
                      <p className="text-[10px] text-stone-300">{img.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm space-y-4">
              <h3 className="font-serif font-bold text-lg">Direktori Pelanggan</h3>
              <div className="divide-y divide-stone-200 dark:divide-stone-800">
                {bookings.map(b => (
                  <div key={b.id} className="py-3 flex justify-between items-center text-sm">
                    <div>
                      <p className="font-bold text-stone-900 dark:text-stone-100">{b.guestName}</p>
                      <p className="text-xs text-stone-500">{b.whatsapp} — Rujukan: {b.reference}</p>
                    </div>
                    <a
                      href={`https://wa.me/${b.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Booking Detail Slide-over / Modal if selected */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-stone-200 dark:border-stone-800 my-8">
            <div className="bg-[#173B2F] text-[#F7F5ED] px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-serif font-bold">Terperinci Tempahan: {selectedBooking.reference}</h3>
                <p className="text-xs text-[#C5A66A]">{selectedBooking.guestName} — {selectedBooking.whatsapp}</p>
              </div>
              <button onClick={() => setSelectedBooking(null)} className="p-2 rounded-full hover:bg-white/10 text-white">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-sm">
              <div className="grid grid-cols-2 gap-4 bg-stone-50 dark:bg-stone-800/50 p-4 rounded-xl">
                <div>
                  <p className="text-xs text-stone-500">Pakej Bilik</p>
                  <p className="font-bold">{selectedBooking.roomPackageName}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Tarikh Menginap</p>
                  <p className="font-bold">{selectedBooking.checkIn} hingga {selectedBooking.checkOut} ({selectedBooking.nightsCount} malam)</p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Jumlah Penginapan</p>
                  <p className="font-bold font-mono">RM {selectedBooking.accommodationTotal}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Deposit Keselamatan</p>
                  <p className="font-bold font-mono">RM {selectedBooking.securityDeposit} ({selectedBooking.paymentStatus.refund})</p>
                </div>
              </div>

              {/* Status Actions */}
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id, 'Confirmed')}
                  className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
                >
                  Set Confirmed
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id, 'Checked In')}
                  className="px-3 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold"
                >
                  Set Checked In
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id, 'Completed')}
                  className="px-3 py-2 bg-stone-600 text-white rounded-xl text-xs font-semibold"
                >
                  Set Completed
                </button>
                <button
                  onClick={() => handleRefundDeposit(selectedBooking.id)}
                  className="px-3 py-2 bg-purple-600 text-white rounded-xl text-xs font-semibold"
                >
                  Pulangkan Deposit (Refund RM100)
                </button>
                <button
                  onClick={() => setIsReceiptOpen(true)}
                  className="px-3 py-2 bg-[#C5A66A] text-[#173B2F] rounded-xl text-xs font-bold"
                >
                  Cetak Resit Rasmi
                </button>
              </div>

              {/* Booking Notes Timeline */}
              <div className="border-t border-stone-200 dark:border-stone-800 pt-4 space-y-4">
                <h4 className="font-serif font-bold">Nota Peribadi Tempahan (Booking Notes)</h4>
                <div className="space-y-3">
                  {selectedBookingNotes.map((n: any) => (
                    <div key={n.id} className="p-3 bg-stone-50 dark:bg-stone-800 rounded-xl text-xs space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>{n.title}</span>
                        <span className="text-stone-400">{new Date(n.createdAt).toLocaleString('ms-MY')}</span>
                      </div>
                      <p className="text-stone-600 dark:text-stone-300">{n.body}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const title = (form.elements.namedItem('noteTitle') as HTMLInputElement).value;
                  const body = (form.elements.namedItem('noteBody') as HTMLTextAreaElement).value;
                  await handleCreateBookingNote(selectedBooking.id, title, body, 'Normal');
                  form.reset();
                }} className="space-y-2 pt-2">
                  <input
                    name="noteTitle"
                    placeholder="Tajuk catatan..."
                    required
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-xs bg-stone-50 dark:bg-stone-800"
                  />
                  <textarea
                    name="noteBody"
                    placeholder="Tulis nota peribadi untuk tempahan ini..."
                    rows={2}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-xs bg-stone-50 dark:bg-stone-800"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#173B2F] text-white rounded-lg text-xs font-semibold">
                    Tambah Nota Tempahan
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal for Admin */}
      <ReceiptModal
        booking={selectedBooking}
        settings={settings}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />

      {/* Manual Booking Modal */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form onSubmit={handleManualBookingSubmit} className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-serif font-bold text-lg">Tambah Tempahan Manual (Owner)</h3>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Nama Tetamu</label>
              <input
                type="text"
                value={manualName}
                onChange={e => setManualName(e.target.value)}
                required
                className="w-full px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">No. WhatsApp</label>
              <input
                type="text"
                value={manualWhatsapp}
                onChange={e => setManualWhatsapp(e.target.value)}
                required
                className="w-full px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Pakej Bilik</label>
              <select
                value={manualPkgId}
                onChange={e => setManualPkgId(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
              >
                {roomPackages.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (RM{p.ratePerNight}/malam)</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1">Daftar Masuk</label>
                <input
                  type="date"
                  value={manualCheckIn}
                  onChange={e => setManualCheckIn(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1">Daftar Keluar</label>
                <input
                  type="date"
                  value={manualCheckOut}
                  onChange={e => setManualCheckOut(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Nota Khas</label>
              <textarea
                value={manualNotes}
                onChange={e => setManualNotes(e.target.value)}
                rows={2}
                className="w-full px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsManualModalOpen(false)}
                className="px-4 py-2 bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-xl text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#173B2F] text-white rounded-xl text-xs font-semibold"
              >
                Cipta Tempahan Manual
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Block Dates Modal */}
      {isBlockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form onSubmit={handleBlockDatesSubmit} className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-serif font-bold text-lg">Sekat Tarikh Villa (Maintenance / Peribadi)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1">Dari Tarikh</label>
                <input
                  type="date"
                  value={blockCheckIn}
                  onChange={e => setBlockCheckIn(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1">Hingga Tarikh</label>
                <input
                  type="date"
                  value={blockCheckOut}
                  onChange={e => setBlockCheckOut(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Sebab Sekatan</label>
              <input
                type="text"
                value={blockReason}
                onChange={e => setBlockReason(e.target.value)}
                placeholder="Cth: Penyelenggaraan kolam / Kegunaan keluarga"
                required
                className="w-full px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm bg-stone-50 dark:bg-stone-800"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsBlockModalOpen(false)}
                className="px-4 py-2 bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-xl text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#173B2F] text-white rounded-xl text-xs font-semibold"
              >
                Sekat Tarikh
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
