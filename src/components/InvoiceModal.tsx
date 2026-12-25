import { useRef, useState } from 'react';
import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import {
  Check,
  Copy,
  Download,
  Loader2,
  MessageCircle,
  Printer,
  X,
} from 'lucide-react';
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
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

function waitForImage(img: HTMLImageElement, timeoutMs = 4000): Promise<void> {
  if (img.complete && img.naturalWidth > 0) {
    return Promise.resolve();
  }
  if (img.complete && img.naturalWidth === 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, timeoutMs);
    const cleanup = () => {
      clearTimeout(timer);
      img.removeEventListener('load', onDone);
      img.removeEventListener('error', onDone);
    };
    const onDone = () => {
      cleanup();
      resolve();
    };
    img.addEventListener('load', onDone);
    img.addEventListener('error', onDone);
  });
}

async function waitForAssets(container: HTMLElement): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness failures in restricted WebViews
    }
  }
  const images = Array.from(container.querySelectorAll('img'));
  await Promise.all(images.map((img) => waitForImage(img)));
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

export function InvoiceModal({
  transaction,
  storeInfo,
  logo,
  onClose,
  onNotify,
}: InvoiceModalProps) {
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const invoiceRef = useRef<HTMLDivElement | null>(null);

  const invNo = getInvoiceNumber(transaction.date, transaction.id);
  const safeFileName = `Invoice-${invNo.replace(/[^A-Za-z0-9_-]/g, '_')}.pdf`;
  const subtotal = transaction.unitPrice * transaction.qty;
  const activeLogo = logo || DEFAULT_LOGO_DATA_URL;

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
      onNotify('Teks invoice disalin ke clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Gagal menyalin teks invoice', 'error');
    }
  };

  const handleNativePrint = async () => {
    const source = invoiceRef.current;
    if (source) {
      await waitForAssets(source);
    }
    const previousTitle = document.title;
    document.title = safeFileName.replace(/\.pdf$/i, '');
    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);
    window.print();
    setTimeout(restoreTitle, 1500);
  };

  const handleExportPdf = async () => {
    const source = invoiceRef.current;
    if (!source || exporting) return;

    setExporting(true);
    let cloneWrapper: HTMLDivElement | null = null;

    try {
      // Render an offscreen fixed-width (720px) clone so PDF output is crisp,
      // full-width A4 portrait even when triggered on a narrow mobile screen.
      cloneWrapper = document.createElement('div');
      cloneWrapper.setAttribute('aria-hidden', 'true');
      cloneWrapper.style.position = 'fixed';
      cloneWrapper.style.left = '-10000px';
      cloneWrapper.style.top = '0';
      cloneWrapper.style.width = '720px';
      cloneWrapper.style.background = '#FFFFFF';
      cloneWrapper.style.padding = '0';
      cloneWrapper.style.margin = '0';
      cloneWrapper.style.zIndex = '-1';
      cloneWrapper.style.pointerEvents = 'none';

      const clonedInvoice = source.cloneNode(true) as HTMLDivElement;
      clonedInvoice.removeAttribute('id');
      clonedInvoice.style.width = '720px';
      clonedInvoice.style.maxWidth = '720px';
      clonedInvoice.style.background = '#FFFFFF';
      clonedInvoice.style.padding = '36px';
      clonedInvoice.style.margin = '0';
      clonedInvoice.style.borderRadius = '16px';
      clonedInvoice.style.border = '1px solid #E9D8C5';
      clonedInvoice.style.boxSizing = 'border-box';
      clonedInvoice.style.overflow = 'visible';

      // Ensure table wrappers inside the clone never clip horizontally
      clonedInvoice.querySelectorAll<HTMLElement>('.invoice-table-wrap').forEach((el) => {
        el.style.overflow = 'visible';
      });

      // Ensure images use CORS safely; fall back to default local logo if needed
      clonedInvoice.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
        if (!img.getAttribute('src')?.startsWith('data:')) {
          img.crossOrigin = 'anonymous';
        }
      });

      cloneWrapper.appendChild(clonedInvoice);
      document.body.appendChild(cloneWrapper);

      await waitForAssets(clonedInvoice);

      const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
      const canvas = await html2canvas(clonedInvoice, {
        scale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#FFFFFF',
        logging: false,
        width: clonedInvoice.scrollWidth,
        height: clonedInvoice.scrollHeight,
        windowWidth: 720,
        windowHeight: clonedInvoice.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 12;
      const printableWidth = pageWidth - margin * 2;
      const printableHeight = pageHeight - margin * 2;
      const renderedHeight = (canvas.height * printableWidth) / canvas.width;

      if (renderedHeight <= printableHeight) {
        pdf.addImage(
          imgData,
          'PNG',
          margin,
          margin,
          printableWidth,
          renderedHeight,
          undefined,
          'FAST'
        );
      } else {
        // Slice cleanly across multiple A4 pages if invoice content is very tall
        let heightLeft = renderedHeight;
        let offsetY = margin;
        pdf.addImage(
          imgData,
          'PNG',
          margin,
          offsetY,
          printableWidth,
          renderedHeight,
          undefined,
          'FAST'
        );
        heightLeft -= printableHeight;

        while (heightLeft > 0) {
          offsetY = margin - (renderedHeight - heightLeft);
          pdf.addPage();
          pdf.addImage(
            imgData,
            'PNG',
            margin,
            offsetY,
            printableWidth,
            renderedHeight,
            undefined,
            'FAST'
          );
          heightLeft -= printableHeight;
        }
      }

      pdf.save(safeFileName);
      onNotify(`PDF berhasil diunduh (${safeFileName})`);
    } catch {
      // Fallback to isolated native browser print dialog when direct download fails
      onNotify('Membuka dialog cetak browser sebagai cadangan...', 'error');
      await handleNativePrint();
    } finally {
      if (cloneWrapper && cloneWrapper.parentNode) {
        cloneWrapper.parentNode.removeChild(cloneWrapper);
      }
      setExporting(false);
    }
  };

  return (
    <div
      id="invoice-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      className="fixed inset-0 bg-[#68351F]/45 backdrop-blur-[2px] z-50 flex items-center justify-center p-3 sm:p-4"
    >
      <div
        id="invoice-modal-card"
        className="bg-white rounded-3xl w-full max-w-2xl max-h-[92dvh] overflow-y-auto shadow-2xl border border-[#E9D8C5] animate-fade"
      >
        {/* Modal Header (hidden when printing) */}
        <div className="p-4 sm:p-5 border-b border-[#E9D8C5] flex items-center justify-between sticky top-0 bg-white z-10 no-print">
          <h3
            id="invoice-modal-title"
            className="font-serif text-xl font-semibold text-[#68351F]"
          >
            Invoice Pesanan
          </h3>
          <button
            type="button"
            aria-label="Tutup invoice"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#FFF5DF] text-[#A58A76] hover:text-[#68351F] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable / Exportable Invoice Area */}
        <div
          id="invoice-print"
          ref={invoiceRef}
          className="p-5 sm:p-8 space-y-6 bg-white text-[#68351F]"
        >
          {/* Header Toko & Nomor Invoice */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between border-b border-[#E9D8C5] pb-5 gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-16 h-16 rounded-full bg-[#FFF5DF] border border-[#E9D8C5] overflow-hidden shrink-0">
                <img
                  src={activeLogo}
                  alt={`Logo ${storeInfo.name}`}
                  crossOrigin={activeLogo.startsWith('data:') ? undefined : 'anonymous'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    if (e.currentTarget.src !== window.location.origin + DEFAULT_LOGO_DATA_URL) {
                      e.currentTarget.src = DEFAULT_LOGO_DATA_URL;
                    }
                  }}
                />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-2xl font-bold text-[#68351F] leading-tight">
                  {storeInfo.name}
                </h2>
                <p className="text-xs text-[#8C705B] mt-0.5 leading-relaxed">
                  {storeInfo.address}
                </p>
                <p className="text-xs text-[#8C705B]">
                  WA: {storeInfo.wa || '-'}
                </p>
              </div>
            </div>
            <div className="sm:text-right shrink-0">
              <span className="text-xs font-bold tracking-wider uppercase text-[#8C705B]">
                Invoice
              </span>
              <p className="text-sm font-bold text-[#68351F] mt-0.5 tabular-nums">
                {invNo}
              </p>
              <p className="text-xs text-[#8C705B] tabular-nums">
                {transaction.date}
              </p>
            </div>
          </div>

          {/* Kepada Yth & Status Pembayaran */}
          <div className="flex justify-between items-start gap-4 text-sm">
            <div>
              <p className="text-xs text-[#8C705B] font-semibold">
                Kepada Yth.
              </p>
              <p className="font-semibold text-[#68351F] mt-0.5">
                {transaction.customer || 'Pelanggan'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#8C705B] font-semibold">
                Status Pembayaran
              </p>
              <p
                className={`mt-1 inline-block text-xs font-semibold px-3 py-1 rounded-full ${
                  transaction.status === 'Lunas'
                    ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                    : 'bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]'
                }`}
              >
                {transaction.status}
              </p>
            </div>
          </div>

          {/* Tabel Produk / Jasa */}
          <div className="invoice-table-wrap border border-[#E9D8C5] rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#FAF0DC] text-xs font-semibold text-[#8C705B] border-b border-[#E9D8C5]">
                  <th className="py-3 px-4">Produk / Jasa</th>
                  <th className="py-3 px-4 text-center whitespace-nowrap">Qty</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Harga</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr className="text-[#68351F] bg-white">
                  <td className="py-3.5 px-4 font-medium min-w-[160px]">
                    {transaction.productName}
                  </td>
                  <td className="py-3.5 px-4 text-center tabular-nums whitespace-nowrap">
                    {transaction.qty}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                    {formatRp(transaction.unitPrice)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold whitespace-nowrap tabular-nums">
                    {formatRp(subtotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Ringkasan Pembayaran */}
          <div className="space-y-2 text-sm border-t border-[#E9D8C5] pt-4">
            <div className="flex justify-between text-[#8C705B]">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#68351F]">
                {formatRp(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#8C705B]">
              <span>Diskon</span>
              <span className="tabular-nums">
                − {formatRp(transaction.discount || 0)}
              </span>
            </div>
            <div className="flex justify-between text-[#8C705B]">
              <span>Metode Pembayaran</span>
              <span className="font-medium text-[#68351F]">
                {transaction.method}
              </span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-[#E9D8C5]">
              <span className="font-semibold text-[#68351F]">
                Total Pembayaran
              </span>
              <span className="font-serif text-2xl font-bold text-[#68351F] tabular-nums">
                {formatRp(transaction.total)}
              </span>
            </div>
          </div>

          {/* Catatan Kaki */}
          <div className="text-center pt-4 border-t border-[#E9D8C5]">
            <p className="text-xs italic text-[#8C705B] leading-relaxed">
              {storeInfo.footer}
            </p>
          </div>
        </div>

        {/* Action Buttons (hidden when printing) */}
        <div className="p-4 sm:p-5 border-t border-[#E9D8C5] flex flex-wrap items-center justify-end gap-2.5 bg-[#FFF9EC] no-print">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E9D8C5] bg-white text-[#68351F] text-sm font-medium hover:bg-[#FFF5DF] transition cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#047857]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copied ? 'Tersalin' : 'Salin Teks'}
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#047857] text-white text-sm font-medium hover:bg-[#065F46] transition whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            Kirim WA
          </a>

          <button
            type="button"
            onClick={handleNativePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#68351F]/30 bg-white text-[#68351F] text-sm font-medium hover:bg-[#FFF5DF] transition cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Cetak
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#68351F] text-[#FFF5DF] text-sm font-medium hover:opacity-90 disabled:opacity-65 transition cursor-pointer whitespace-nowrap"
          >
            {exporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {exporting ? 'Membuat PDF...' : 'Cetak / Unduh PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
