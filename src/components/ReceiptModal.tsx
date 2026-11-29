/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Printer, Download, CheckCircle, Building } from 'lucide-react';

interface ReceiptModalProps {
  booking: any;
  settings: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function ReceiptModal({ booking, settings, isOpen, onClose }: ReceiptModalProps) {
  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-stone-200 dark:border-stone-800 my-8">
        {/* Top actions */}
        <div className="bg-[#173B2F] text-[#F7F5ED] px-6 py-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-[#C5A66A]" />
            <h3 className="text-lg font-serif font-bold">Resit Rasmi / Akuan Bayaran</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" />
              Cetak / PDF
            </button>
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Receipt Body */}
        <div className="p-8 space-y-6 text-stone-800 dark:text-stone-200 bg-white dark:bg-stone-900">
          {/* Header */}
          <div className="text-center border-b border-stone-200 dark:border-stone-800 pb-6">
            <h2 className="text-2xl font-serif font-bold text-[#173B2F] dark:text-[#C5A66A]">{settings.villaName}</h2>
            <p className="text-xs text-stone-500 mt-1">{settings.location}</p>
            <p className="text-xs text-stone-500">Tel: {settings.contactHjAli} / {settings.contactPuanZaleha}</p>
            <div className="mt-3 inline-block bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1 mx-auto">
              <CheckCircle className="w-3.5 h-3.5" />
              BAYARAN DISAHKAN RASMI
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 text-sm border-b border-stone-200 dark:border-stone-800 pb-6">
            <div>
              <p className="text-xs text-stone-500 uppercase tracking-wider">No. Rujukan</p>
              <p className="font-mono font-bold text-stone-900 dark:text-stone-100">{booking.reference}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500 uppercase tracking-wider">Tarikh Terbit</p>
              <p className="font-semibold">{new Date().toLocaleDateString('ms-MY')}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500 uppercase tracking-wider">Nama Tetamu</p>
              <p className="font-semibold">{booking.guestName}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500 uppercase tracking-wider">No. Telefon</p>
              <p className="font-semibold">{booking.whatsapp}</p>
            </div>
          </div>

          {/* Stay Info */}
          <div className="space-y-3 text-sm border-b border-stone-200 dark:border-stone-800 pb-6">
            <div className="flex justify-between">
              <span className="text-stone-500">Pakej Pilihan</span>
              <span className="font-semibold">{booking.roomPackageName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Tarikh Menginap</span>
              <span className="font-semibold">{booking.checkIn} hingga {booking.checkOut} ({booking.nightsCount} malam)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Jumlah Penginapan</span>
              <span className="font-semibold">RM {booking.accommodationTotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Deposit Keselamatan (Refundable)</span>
              <span className="font-semibold">RM {booking.securityDeposit}</span>
            </div>
          </div>

          {/* Payment Status Summary */}
          <div className="p-4 bg-stone-50 dark:bg-stone-800 rounded-xl space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Deposit (RM100):</span>
              <span className="font-bold text-emerald-600">{booking.paymentStatus.deposit}</span>
            </div>
            <div className="flex justify-between">
              <span>Baki Penginapan:</span>
              <span className="font-bold text-emerald-600">{booking.paymentStatus.balance}</span>
            </div>
            <div className="flex justify-between">
              <span>Deposit Keselamatan:</span>
              <span className="font-bold text-stone-700 dark:text-stone-300">{booking.paymentStatus.refund}</span>
            </div>
          </div>

          {/* Footer note */}
          <div className="text-center text-xs text-stone-500 pt-2">
            <p>Terima kasih kerana memilih {settings.villaName}. Sila bawa resit ini semasa daftar masuk.</p>
            <p className="mt-1 font-mono">{settings.bankName} — {settings.accountName} ({settings.accountNumber})</p>
          </div>
        </div>
      </div>
    </div>
  );
}
