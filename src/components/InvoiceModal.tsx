import { Check, Copy, MessageCircle, Printer, X } from 'lucide-react';
import { useState } from 'react';
import {
  DEFAULT_LOGO_DATA_URL,
  formatRp,
  getInvoiceNumber,
} from '../constants';
import type { StoreInfo, Transaction } from '../types';

interface InvoiceModalProps {
  transaction: Transaction;
  storeInfo: StoreInfo;
  logo: string;
  onClose: () => void;
  onCopied: () => void;
}

export function InvoiceModal({
  transaction,
  storeInfo,
  logo,
  onClose,
  onCopied,
}: InvoiceModalProps) {
  const [copied, setCopied] = useState(false);

  const invNo = getInvoiceNumber(transaction.date, transaction.id);
  const subtotal = transaction.unitPrice * transaction.qty;

  const waMessage = [
    `Halo ${transaction.customer || 'Kak'},`,
    '',
    `Berikut invoice pesanan Anda dari *${storeInfo.name}*:`,
    `• No. Invoice: ${invNo}`,
    `• Tanggal: ${transaction.date}`,
    `• Produk: ${transaction.productName} (${transaction.qty}x)`,
    `• Total: *${formatRp(transaction.total)}*`,
    `• Metode: ${transaction.method}`,
    `• Status: ${transaction.status}`,
    '',
    storeInfo.footer,
  ].join('\n');

  const waHref = `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(waMessage);
      setCopied(true);
      onCopied();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored cleanly
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 bg-dark-brown/45 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto shadow-2xl border border-soft-beige animate-fade">
        <div className="p-4 sm:p-5 border-b border-soft-beige flex items-center justify-between sticky top-0 bg-white z-10 no-print">
          <h3 className="font-serif text-xl font-semibold text-dark-brown">
            Invoice Pesanan
          </h3>
          <button
            type="button"
            aria-label="Tutup invoice"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-cream text-muted-brown cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div id="invoice-print-area" className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between border-b border-soft-beige pb-5 gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-full bg-cream border border-soft-beige overflow-hidden shrink-0">
                <img
                  src={logo || DEFAULT_LOGO_DATA_URL}
                  alt="Logo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_LOGO_DATA_URL;
                  }}
                />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-dark-brown">
                  {storeInfo.name}
                </h2>
                <p className="text-xs text-muted-brown">{storeInfo.address}</p>
                <p className="text-xs text-muted-brown">
                  WA: {storeInfo.wa || '-'}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-xs font-bold tracking-wider text-muted-brown">
                Invoice
              </span>
              <p className="text-sm font-bold text-dark-brown mt-0.5 tabular-nums">
                {invNo}
              </p>
              <p className="text-xs text-muted-brown tabular-nums">
                {transaction.date}
              </p>
            </div>
          </div>

          <div className="flex justify-between items-start text-sm">
            <div>
              <p className="text-xs text-muted-brown font-semibold">
                Kepada Yth.
              </p>
              <p className="font-semibold text-dark-brown mt-0.5">
                {transaction.customer || 'Pelanggan'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-brown font-semibold">
                Status Pembayaran
              </p>
              <p
                className={`mt-1 text-xs font-semibold ${
                  transaction.status === 'Lunas'
                    ? 'text-emerald-800'
                    : 'text-amber-800'
                }`}
              >
                {transaction.status}
              </p>
            </div>
          </div>

          <div className="border border-soft-beige rounded-2xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream/60 text-xs font-semibold text-muted-brown border-b border-soft-beige">
                <tr>
                  <th className="py-2.5 px-4">Produk / Jasa</th>
                  <th className="py-2.5 px-4 text-center">Qty</th>
                  <th className="py-2.5 px-4 text-right">Harga</th>
                  <th className="py-2.5 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr className="text-dark-brown">
                  <td className="py-3 px-4 font-medium">
                    {transaction.productName}
                  </td>
                  <td className="py-3 px-4 text-center tabular-nums">
                    {transaction.qty}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap tabular-nums">
                    {formatRp(transaction.unitPrice)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold whitespace-nowrap tabular-nums">
                    {formatRp(subtotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-1.5 text-sm border-t border-soft-beige pt-4">
            <div className="flex justify-between text-muted-brown">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatRp(subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted-brown">
              <span>Diskon</span>
              <span className="tabular-nums">
                − {formatRp(transaction.discount || 0)}
              </span>
            </div>
            <div className="flex justify-between text-muted-brown">
              <span>Metode Pembayaran</span>
              <span>{transaction.method}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-soft-beige/70">
              <span className="font-semibold text-dark-brown">
                Total Pembayaran
              </span>
              <span className="font-serif text-2xl font-bold text-dark-brown tabular-nums">
                {formatRp(transaction.total)}
              </span>
            </div>
          </div>

          <div className="text-center pt-4 border-t border-soft-beige/60">
            <p className="text-xs italic text-muted-brown">{storeInfo.footer}</p>
          </div>
        </div>

        <div className="p-4 sm:p-5 border-t border-soft-beige flex flex-wrap justify-end gap-2.5 bg-cream/30 no-print">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-soft-beige bg-white text-dark-brown text-sm font-medium hover:bg-cream transition cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-700" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copied ? 'Tersalin' : 'Salin Teks'}
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            Kirim WA
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-dark-brown text-cream text-sm font-medium hover:opacity-90 transition cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Cetak / PDF
          </button>
        </div>
      </div>
    </div>
  );
}
