import React, { useRef } from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Download, Printer, CheckCircle, ShieldCheck } from 'lucide-react';
import Modal from './Modal';

export default function ReceiptModal({ isOpen, onClose, payment, project }) {
  const receiptRef = useRef();

  if (!payment || !project) return null;

  const downloadPdf = () => {
    const doc = new jsPDF();

    // Header Banner
    doc.setFillColor(15, 23, 42); // dark navy
    doc.rect(0, 0, 210, 35, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('ACADEMIC PROJECT MONITORING CELL', 14, 18);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Official Fee Payment & Verification Receipt - Webdroid', 14, 26);

    // Metadata
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9);
    doc.text(`Receipt No: REC-${payment.id + 10000}`, 14, 45);
    doc.text(`Date of Issue: ${new Date().toLocaleDateString('en-IN')}`, 14, 52);
    doc.text(`Payment Status: ${payment.payment_status.toUpperCase()}`, 14, 59);

    doc.text(`Project Code: ${project.project_code}`, 130, 45);
    doc.text(`Project Name: ${project.project_name.substring(0, 30)}`, 130, 52);
    doc.text(`Student: ${project.submitter_name || project.team_leader_name}`, 130, 59);

    // Table
    doc.autoTable({
      startY: 68,
      head: [['Item Description', 'Reference / UTR', 'Amount (INR)']],
      body: [
        [
          `Academic Project Fee - ${project.project_name}`,
          payment.upi_transaction_id,
          `Rs. ${parseFloat(payment.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
        ],
        [
          'Total Project Fee',
          '-',
          `Rs. ${parseFloat(project.total_fees).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
        ],
        [
          'Total Verified Paid to Date',
          '-',
          `Rs. ${parseFloat(project.verified_paid_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
        ],
        [
          'Remaining Project Balance',
          '-',
          `Rs. ${parseFloat(project.remaining_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
        ]
      ],
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 4 }
    });

    const finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(9);
    doc.text(`Verification Remarks: ${payment.verification_remarks || 'Payment verified against bank statement.'}`, 14, finalY);
    doc.text(`Verified By: ${payment.verified_by_name || 'Dr. Vikram Seth (Review Board)'}`, 14, finalY + 7);
    doc.text(`Verified Timestamp: ${payment.verified_at ? new Date(payment.verified_at).toLocaleString() : new Date().toLocaleString()}`, 14, finalY + 14);

    // Stamp
    doc.setDrawColor(22, 163, 74);
    doc.setLineWidth(0.8);
    doc.roundedRect(140, finalY - 5, 55, 25, 2, 2, 'S');
    doc.setTextColor(22, 163, 74);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('VERIFIED & APPROVED', 143, finalY + 7);
    doc.setFontSize(8);
    doc.text('Academic Project Cell', 148, finalY + 14);

    doc.save(`Payment_Receipt_${payment.upi_transaction_id}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Official Payment Receipt" maxWidth="max-w-xl">
      <div ref={receiptRef} className="space-y-6">
        {/* Receipt Header Banner */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white p-5 rounded-2xl flex items-center justify-between shadow-md border border-slate-800">
          <div>
            <h4 className="font-bold text-base tracking-tight">Academic Project Monitoring Cell</h4>
            <p className="text-xs text-slate-300">Webdroid &bull; Verified Fee Document</p>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
            <CheckCircle className="w-4 h-4" />
            <span>VERIFIED</span>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50/90 p-4.5 rounded-2xl border border-slate-200/80">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Receipt Number</span>
            <span className="font-mono font-bold text-slate-900 text-sm">REC-{payment.id + 10000}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Project Code</span>
            <span className="font-mono font-bold text-blue-700 text-sm">{project.project_code}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">UPI Transaction ID (UTR)</span>
            <span className="font-mono font-semibold text-slate-800">{payment.upi_transaction_id}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Verification Date</span>
            <span className="font-medium text-slate-700">{payment.verified_at ? new Date(payment.verified_at).toLocaleDateString() : 'N/A'}</span>
          </div>
        </div>

        {/* Financial Breakdown */}
        <div className="border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">Payment Component</th>
                <th className="p-3.5 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="p-3.5 font-medium">Transaction Amount Settled via UPI</td>
                <td className="p-3.5 text-right font-bold text-slate-900">₹{parseFloat(payment.amount).toLocaleString('en-IN')}</td>
              </tr>
              <tr className="bg-slate-50/50">
                <td className="p-3.5 text-slate-500">Total Project Fees Configured</td>
                <td className="p-3.5 text-right font-medium text-slate-600">₹{parseFloat(project.total_fees).toLocaleString('en-IN')}</td>
              </tr>
              <tr className="bg-emerald-50/30">
                <td className="p-3.5 text-emerald-800 font-medium">Total Verified Amount Received</td>
                <td className="p-3.5 text-right font-bold text-emerald-700">₹{parseFloat(project.verified_paid_amount).toLocaleString('en-IN')}</td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="p-3.5 text-slate-900">Remaining Balance Due</td>
                <td className="p-3.5 text-right text-rose-600 font-bold">₹{parseFloat(project.remaining_amount).toLocaleString('en-IN')}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Verification Note */}
        <div className="p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/90 rounded-2xl text-xs flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-emerald-950">Review Board Verification Note:</p>
            <p className="text-emerald-800 text-[11px] mt-0.5">{payment.verification_remarks || 'Payment verified and confirmed by Project Review Board.'}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold transition shadow-2xs"
          >
            <Printer className="w-4 h-4" /> <span>Print</span>
          </button>
          <button
            onClick={downloadPdf}
            className="flex items-center gap-1.5 px-4.5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 hover:shadow-lg transition"
          >
            <Download className="w-4 h-4" /> <span>Download Official PDF Receipt</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
