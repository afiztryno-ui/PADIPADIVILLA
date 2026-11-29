/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Users, Bed, Shield, Upload, CheckCircle2, AlertCircle, Phone, MessageSquare } from 'lucide-react';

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
  securityDeposit: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  contactHjAli: string;
  contactPuanZaleha: string;
}

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomPackages: RoomPackage[];
  settings: PropertySettings;
  onBookingSuccess: (booking: any) => void;
}

export default function BookingModal({ isOpen, onClose, roomPackages, settings, onBookingSuccess }: BookingModalProps) {
  const [step, setStep] = useState<'form' | 'success' | 'proof'>('form');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [selectedPkgId, setSelectedPkgId] = useState(roomPackages[0]?.id || '');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [guestName, setGuestName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [specialRequest, setSpecialRequest] = useState('');
  
  const [occupiedDates, setOccupiedDates] = useState<string[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');
  
  const [createdBooking, setCreatedBooking] = useState<any>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetch('/api/availability')
        .then(res => res.json())
        .then(data => {
          if (data.occupiedDates) setOccupiedDates(data.occupiedDates);
        })
        .catch(err => console.error('Error fetching availability:', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const selectedPkg = roomPackages.find(p => p.id === selectedPkgId) || roomPackages[0];

  // Calculate nights
  const getNights = () => {
    if (!checkIn || !checkOut) return 0;
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = Math.round((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24));
    return diff > 0 ? diff : 0;
  };

  const nights = getNights();
  const accommodationTotal = nights * (selectedPkg?.ratePerNight || 0);
  const securityDeposit = settings.securityDeposit || 100;
  const totalDueNow = securityDeposit; // RM100 security deposit
  const accommodationBalance = accommodationTotal; // 100% due 1 day before check-in

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut || !guestName || !whatsapp) {
      alert('Sila lengkapkan semua maklumat wajib.');
      return;
    }
    if (nights <= 0) {
      alert('Tarikh daftar keluar mestilah selepas tarikh daftar masuk.');
      return;
    }

    setLoadingAvailability(true);
    setAvailabilityError('');

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName,
          whatsapp,
          adults,
          children,
          roomPackageId: selectedPkg.id,
          checkIn,
          checkOut,
          specialRequest
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat tempahan');
      }

      setCreatedBooking(data);
      setStep('success');
      onBookingSuccess(data);
    } catch (err: any) {
      setAvailabilityError(err.message);
    } finally {
      setLoadingAvailability(false);
    }
  };

  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofFile || !createdBooking) {
      setUploadError('Sila pilih fail bukti pembayaran.');
      return;
    }

    setUploading(true);
    setUploadError('');

    const formData = new FormData();
    formData.append('proof', proofFile);

    try {
      const res = await fetch(`/api/bookings/${createdBooking.id}/proof`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat naik bukti');

      setCreatedBooking(data);
      setStep('proof');
    } catch (err: any) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-stone-200 dark:border-stone-800 my-8">
        {/* Header */}
        <div className="bg-[#173B2F] text-[#F7F5ED] px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-serif font-bold">Tempah Padi Padi Villa</h3>
            <p className="text-xs text-[#C5A66A]">Alor Setar, Kedah — Jaminan Tempahan Rasmi</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-[#F7F5ED] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {step === 'form' && (
            <form onSubmit={handleCreateBooking} className="space-y-6">
              {availabilityError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{availabilityError}</span>
                </div>
              )}

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
                    Tarikh Daftar Masuk (Check-In)
                  </label>
                  <input 
                    type="date"
                    min={todayStr}
                    value={checkIn}
                    onChange={e => setCheckIn(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:ring-2 focus:ring-[#173B2F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
                    Tarikh Daftar Keluar (Check-Out)
                  </label>
                  <input 
                    type="date"
                    min={checkIn || todayStr}
                    value={checkOut}
                    onChange={e => setCheckOut(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:ring-2 focus:ring-[#173B2F]"
                  />
                </div>
              </div>

              {/* Room Package */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-2">
                  Pilih Pakej Bilik
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {roomPackages.filter(p => p.active).map(pkg => (
                    <div 
                      key={pkg.id}
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${
                        selectedPkgId === pkg.id 
                          ? 'border-[#173B2F] bg-[#173B2F]/5 dark:bg-[#173B2F]/20' 
                          : 'border-stone-200 dark:border-stone-700 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-serif font-bold text-stone-900 dark:text-stone-100">{pkg.name}</span>
                        <span className="text-sm font-bold text-[#173B2F] dark:text-[#C5A66A]">RM{pkg.ratePerNight}/malam</span>
                      </div>
                      <p className="text-xs text-stone-500 dark:text-stone-400">{pkg.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Guest Counts */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
                    Bilangan Dewasa
                  </label>
                  <input 
                    type="number"
                    min="1"
                    max="20"
                    value={adults}
                    onChange={e => setAdults(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
                    Bilangan Kanak-kanak
                  </label>
                  <input 
                    type="number"
                    min="0"
                    max="20"
                    value={children}
                    onChange={e => setChildren(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
              </div>

              {/* Guest Details */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
                    Nama Penuh (Mengikut IC / Tempahan)
                  </label>
                  <input 
                    type="text"
                    placeholder="Cth: Ahmad bin Abu"
                    value={guestName}
                    onChange={e => setGuestName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
                    Nombor Telefon / WhatsApp
                  </label>
                  <input 
                    type="text"
                    placeholder="Cth: 0123456789"
                    value={whatsapp}
                    onChange={e => setWhatsapp(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
                    Permintaan Khas (Pilihan)
                  </label>
                  <textarea 
                    rows={2}
                    placeholder="Cth: Perlukan tambahan toto / masa daftar masuk lewat"
                    value={specialRequest}
                    onChange={e => setSpecialRequest(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>
              </div>

              {/* Price Summary Box */}
              {nights > 0 && (
                <div className="p-4 bg-stone-100 dark:bg-stone-800 rounded-xl space-y-2 text-sm">
                  <div className="flex justify-between text-stone-600 dark:text-stone-300">
                    <span>Kadar Pakej ({nights} malam × RM{selectedPkg.ratePerNight})</span>
                    <span>RM {accommodationTotal}</span>
                  </div>
                  <div className="flex justify-between text-stone-600 dark:text-stone-300">
                    <span>Deposit Keselamatan (Boleh Dipulangkan)</span>
                    <span>RM {securityDeposit}</span>
                  </div>
                  <div className="border-t border-stone-200 dark:border-stone-700 pt-2 flex justify-between font-bold text-stone-900 dark:text-stone-100">
                    <span>Jumlah Perlu Dibayar Sekarang (Deposit)</span>
                    <span className="text-[#173B2F] dark:text-[#C5A66A]">RM {totalDueNow}</span>
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 pt-1">
                    * Baki penginapan (RM {accommodationBalance}) dijelaskan 1 hari sebelum daftar masuk.
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loadingAvailability || nights <= 0}
                className="w-full py-3.5 bg-[#173B2F] hover:bg-[#122e24] text-white font-medium rounded-xl transition-colors shadow-md disabled:opacity-50"
              >
                {loadingAvailability ? 'Menyemak Kekosongan...' : 'Teruskan ke Pembayaran (Deposit RM100)'}
              </button>
            </form>
          )}

          {step === 'success' && createdBooking && (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">Tempahan Berjaya Direkodkan!</h4>
                <p className="text-xs text-stone-500 mt-1">No. Rujukan Tempahan anda:</p>
                <div className="text-lg font-mono font-bold text-[#173B2F] dark:text-[#C5A66A] mt-1 bg-stone-100 dark:bg-stone-800 py-1 px-3 rounded-lg inline-block">
                  {createdBooking.reference}
                </div>
              </div>

              {/* Bank Transfer Details */}
              <div className="bg-[#F7F5ED] dark:bg-stone-800 p-5 rounded-xl text-left space-y-3 border border-[#C5A66A]/30">
                <h5 className="font-serif font-bold text-stone-900 dark:text-stone-100">Maklumat Pembayaran (Bank Transfer / DuitNow)</h5>
                <div className="text-sm space-y-1 text-stone-700 dark:text-stone-300">
                  <p><strong>Nama Bank:</strong> {settings.bankName}</p>
                  <p><strong>Nama Akaun:</strong> {settings.accountName}</p>
                  <p><strong>No. Akaun:</strong> <span className="font-mono font-bold">{settings.accountNumber}</span></p>
                  <p className="text-red-600 dark:text-red-400 font-semibold pt-1">Jumlah Deposit: RM {createdBooking.totalDueNow}</p>
                </div>
              </div>

              {/* Proof Upload Form */}
              <form onSubmit={handleUploadProof} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1">
                    Muat Naik Bukti Resit Bayaran (JPG, PNG, PDF)
                  </label>
                  <input 
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={e => setProofFile(e.target.files?.[0] || null)}
                    required
                    className="w-full text-sm text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#173B2F] file:text-white hover:file:bg-[#122e24]"
                  />
                </div>

                {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full py-3 bg-[#173B2F] hover:bg-[#122e24] text-white font-medium rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Memuat Naik Resit...' : 'Hantar Resit Bayaran'}
                </button>
              </form>
            </div>
          )}

          {step === 'proof' && createdBooking && (
            <div className="space-y-6 text-center py-6">
              <div className="w-16 h-16 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center mx-auto">
                <Shield className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">Resit Telah Dihantar!</h4>
                <p className="text-sm text-stone-600 dark:text-stone-300 mt-2">
                  Terima kasih! Resit anda telah berjaya diterima dan sedang menunggu pengesahan manual daripada pemilik (Hj Ali / Puan Zaleha). Tarikh anda kini dikunci sementara.
                </p>
              </div>

              <div className="p-4 bg-stone-100 dark:bg-stone-800 rounded-xl text-left space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Rujukan</span>
                  <span className="font-mono font-bold">{createdBooking.reference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Tarikh Menginap</span>
                  <span className="font-semibold">{createdBooking.checkIn} hingga {createdBooking.checkOut}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Status</span>
                  <span className="font-semibold text-amber-600">Menunggu Pengesahan Pemilik</span>
                </div>
              </div>

              {/* WhatsApp notification button */}
              <a
                href={`https://wa.me/60124364606?text=${encodeURIComponent(`Hai Hj Ali, saya telah membuat tempahan di Padi Padi Villa dengan No. Rujukan ${createdBooking.reference} (${createdBooking.checkIn} hingga ${createdBooking.checkOut}) dan telah memuat naik resit bayaran deposit RM100. Mohon semak. Terima kasih.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-5 h-5" />
                Hubungi Pemilik via WhatsApp
              </a>

              <button
                onClick={onClose}
                className="w-full py-2.5 text-sm text-stone-600 dark:text-stone-400 hover:underline"
              >
                Tutup Tingkap
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
