import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, QrCode, ShieldCheck, Info, ExternalLink, AlertCircle } from 'lucide-react';

export default function DynamicQRCode({
  upiId,
  accountName,
  amount,
  projectCode,
  note = ''
}) {
  const [copied, setCopied] = useState(false);

  const parsedAmount = Number(amount);
  const isValidAmount = Number.isFinite(parsedAmount) && parsedAmount > 0;
  const cleanAmount = isValidAmount ? parsedAmount.toFixed(2) : '';
  const transactionNote = note || `Fee for ${projectCode || 'Project'}`;
  const isPlaceholderUpi = !upiId || upiId.trim().toLowerCase() === 'academicprojects@upi';
  const isValidUpiId = /^[A-Za-z0-9._-]{2,256}@[A-Za-z0-9.-]{2,64}$/.test(upiId || '');
  const canPay = isValidUpiId && !isPlaceholderUpi && isValidAmount;

  // Official NPCI UPI payment URI
  const upiUri = canPay
    ? `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodeURIComponent(accountName)}&am=${cleanAmount}&tn=${encodeURIComponent(transactionNote)}&cu=INR`
    : '';

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 text-sm">Dynamic UPI Payment QR</h4>
            <p className="text-xs text-slate-500">Scan using any UPI App</p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border ${
          canPay ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-amber-700 bg-amber-50 border-amber-200'
        }`}>
          {canPay ? <ShieldCheck className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
          {canPay ? 'UPI Payment Ready' : 'Setup Required'}
        </span>
      </div>

      {/* QR Code Container */}
      <div className="relative p-4 bg-gradient-to-b from-slate-50 to-white rounded-2xl border-2 border-dashed border-blue-200 shadow-inner flex flex-col items-center">
        {canPay ? (
          <>
            <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100">
              <QRCodeSVG
                value={upiUri}
                size={240}
                level="M"
                includeMargin={true}
                bgColor="#ffffff"
                fgColor="#0f172a"
                title={`UPI payment QR for ${projectCode || 'project'}`}
              />
            </div>
            <div className="mt-3 text-center">
              <p className="text-xs text-slate-500">Payable Amount</p>
              <p className="text-xl font-bold text-slate-900 tracking-tight">₹{parsedAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <a
              href={upiUri}
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open in UPI App
            </a>
          </>
        ) : (
          <div className="flex min-h-[220px] max-w-xs flex-col items-center justify-center px-4 text-center">
            <AlertCircle className="h-8 w-8 text-amber-500" />
            <p className="mt-3 text-sm font-bold text-slate-800">
              {isPlaceholderUpi || !isValidUpiId ? 'Valid UPI ID required' : 'No payable amount'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {isPlaceholderUpi || !isValidUpiId
                ? 'The configured UPI ID is missing or is the sample placeholder. Ask the manager to set the correct active UPI ID.'
                : 'There is no outstanding amount for this project to pay.'}
            </p>
          </div>
        )}
      </div>

      {/* UPI Details & Copy */}
      <div className="w-full mt-5 space-y-2.5 text-xs">
        <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Official UPI ID</span>
            <span className="font-mono font-medium text-slate-700">{upiId}</span>
          </div>
          <button
            onClick={() => copyToClipboard(upiId)}
            className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-100 rounded-lg border border-slate-200 text-slate-600 font-medium transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Payee Account</span>
            <span className="font-medium text-slate-700">{accountName}</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Project Ref Note</span>
            <span className="font-mono text-slate-700">{transactionNote}</span>
          </div>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="mt-4 flex items-start gap-2 text-[11px] text-slate-500 bg-blue-50/50 p-2.5 rounded-xl border border-blue-100">
        <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
        <p>Supported on Google Pay, PhonePe, Paytm, BHIM & all UPI apps. Enter exact reference note while paying.</p>
      </div>
    </div>
  );
}
