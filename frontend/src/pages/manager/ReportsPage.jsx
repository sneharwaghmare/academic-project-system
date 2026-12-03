import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import {
  FileSpreadsheet, Download, FileText, CheckCircle2,
  Calendar, Table, BarChart3, Printer, Filter, Building2,
  IndianRupee, RefreshCw
} from 'lucide-react';

export default function ReportsPage() {
  const [reportType, setReportType] = useState('projects');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState([]);
  const [summaryData, setSummaryData] = useState(null);

  const { showToast } = useNotification();

  useEffect(() => {
    fetchReport();
  }, [reportType, collegeFilter, statusFilter, fromDate, toDate]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      if (reportType === 'projects') {
        const res = await api.get('/reports/projects', {
          params: { college: collegeFilter || undefined, status: statusFilter || undefined, from_date: fromDate || undefined, to_date: toDate || undefined }
        });
        if (res.data.success) {
          setReportData(res.data.projects || []);
        }
      } else if (reportType === 'payments') {
        const res = await api.get('/reports/payments', {
          params: { status: statusFilter || undefined, from_date: fromDate || undefined, to_date: toDate || undefined }
        });
        if (res.data.success) {
          setReportData(res.data.payments || []);
        }
      } else if (reportType === 'revenue') {
        const res = await api.get('/reports/revenue');
        if (res.data.success) {
          setSummaryData(res.data);
          setReportData(res.data.collegeWise || []);
        }
      } else if (reportType === 'students') {
        const res = await api.get('/students', {
          params: { college: collegeFilter || undefined }
        });
        if (res.data.success) {
          setReportData(res.data.students || []);
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Error generating report data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = async () => {
    try {
      if (reportType === 'projects') {
        const response = await api.get('/reports/export/projects-csv', { responseType: 'blob' });
        downloadBlob(response.data, 'Academic_Projects_Official_Report.csv');
      } else if (reportType === 'payments') {
        const response = await api.get('/reports/export/payments-csv', { responseType: 'blob' });
        downloadBlob(response.data, 'UPI_Payments_Financial_Report.csv');
      } else {
        // Generate CSV in browser for students or revenue
        let csv = '';
        if (reportType === 'students') {
          csv = 'ID,Full Name,Email,Phone,College,Department,Academic Year,Projects Count,Enrolled Date\n';
          reportData.forEach(s => {
            csv += `${s.id},"${s.full_name}","${s.email}","${s.phone}","${s.college}","${s.department}","${s.academic_year}",${s.project_count || 0},"${s.created_at}"\n`;
          });
          downloadBlob(new Blob([csv], { type: 'text/csv' }), 'Student_Directory_Report.csv');
        } else if (reportType === 'revenue') {
          csv = 'College Name,Total Projects,Total Verified Revenue (INR)\n';
          reportData.forEach(r => {
            csv += `"${r.college}",${r.project_count},${r.total_verified_amount}\n`;
          });
          downloadBlob(new Blob([csv], { type: 'text/csv' }), 'College_Revenue_Report.csv');
        }
      }
      showToast('CSV report downloaded successfully.');
    } catch (err) {
      showToast('Error exporting CSV report.', 'error');
    }
  };

  const downloadBlob = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF('landscape');

    // Header Banner
    doc.setFillColor(15, 23, 42); // dark navy
    doc.rect(0, 0, 297, 28, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('WEBDROID - ACADEMIC PROJECT MONITORING SYSTEM', 14, 14);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const titleMap = {
      projects: 'Academic Projects Master Register & Lifecycle Status',
      payments: 'UPI Payment Transactions & Financial Audit Report',
      revenue: 'College-Wise Revenue & Fee Collection Summary',
      students: 'Registered Student Candidates Directory'
    };
    doc.text(`Official Report: ${titleMap[reportType]} | Generated: ${new Date().toLocaleString('en-IN')}`, 14, 22);

    let head = [];
    let body = [];

    if (reportType === 'projects') {
      head = [['Project ID', 'Project Name', 'College', 'Department', 'Leader', 'Status', 'Progress', 'Total Fees', 'Paid', 'Balance']];
      body = reportData.map(p => [
        p.project_code,
        p.project_name.substring(0, 30),
        p.college.substring(0, 25),
        p.department.substring(0, 20),
        p.team_leader_name,
        p.approval_status,
        `${p.progress_percentage}%`,
        `Rs. ${parseFloat(p.total_fees).toLocaleString()}`,
        `Rs. ${parseFloat(p.verified_paid_amount).toLocaleString()}`,
        `Rs. ${parseFloat(p.remaining_amount).toLocaleString()}`
      ]);
    } else if (reportType === 'payments') {
      head = [['ID', 'Project Code', 'Project Name', 'Student Name', 'Amount (INR)', 'Method', 'UTR Reference', 'Status', 'Submitted Date']];
      body = reportData.map(p => [
        p.id,
        p.project_code,
        p.project_name.substring(0, 25),
        p.student_name,
        `Rs. ${parseFloat(p.amount).toLocaleString()}`,
        p.payment_method,
        p.upi_transaction_id,
        p.payment_status,
        new Date(p.submitted_at).toLocaleDateString()
      ]);
    } else if (reportType === 'revenue') {
      head = [['College / Institution', 'Projects Count', 'Total Verified Revenue']];
      body = reportData.map(r => [
        r.college,
        r.project_count,
        `Rs. ${parseFloat(r.total_verified_amount).toLocaleString()}`
      ]);
    } else if (reportType === 'students') {
      head = [['Student Name', 'Email Address', 'Phone Number', 'College', 'Department', 'Academic Year', 'Projects']];
      body = reportData.map(s => [
        s.full_name,
        s.email,
        s.phone,
        s.college.substring(0, 25),
        s.department.substring(0, 20),
        s.academic_year,
        s.project_count || 0
      ]);
    }

    doc.autoTable({
      startY: 34,
      head: head,
      body: body,
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      styles: { fontSize: 8, cellPadding: 2.5 }
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(`Page ${i} of ${pageCount} - Webdroid Confidential Academic Audit Record`, 14, 205);
    }

    doc.save(`Webdroid_${reportType}_Report.pdf`);
    showToast('PDF report generated and downloaded.');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            Institutional Reports & Analytics
          </h1>
          {/* <p className="text-xs text-slate-500 mt-1">
            SRS Section 14 · Dynamic reporting with date filters, PDF exports, and Excel-compatible CSV exports
          </p> */}
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleDownloadCsv}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleDownloadPdf}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Report Type Selector Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-2 text-xs">
        <button
          onClick={() => setReportType('projects')}
          className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 ${
            reportType === 'projects'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          Projects Master Register
        </button>

        <button
          onClick={() => setReportType('payments')}
          className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 ${
            reportType === 'payments'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <IndianRupee className="w-4 h-4" />
          UPI Payments Collection
        </button>

        <button
          onClick={() => setReportType('revenue')}
          className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 ${
            reportType === 'revenue'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          College-Wise Revenue Summary
        </button>

        <button
          onClick={() => setReportType('students')}
          className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 ${
            reportType === 'students'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Table className="w-4 h-4" />
          Student Candidates Directory
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-slate-500 font-medium">
          <Filter className="w-4 h-4" />
          <span>Filters:</span>
        </div>

        {reportType === 'projects' && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Changes Requested">Changes Requested</option>
            <option value="Rejected">Rejected</option>
          </select>
        )}

        {reportType === 'payments' && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Payment Statuses</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>
        )}

        {(reportType === 'projects' || reportType === 'students') && (
          <input
            type="text"
            value={collegeFilter}
            onChange={(e) => setCollegeFilter(e.target.value)}
            placeholder="Filter by college name..."
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )}

        <div className="flex items-center gap-1 ml-auto">
          <span className="text-slate-400">Date Range:</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-xs focus:outline-none"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-xs focus:outline-none"
          />
        </div>
      </div>

      {/* Live Data Preview Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">
            Live Records ({reportData.length} items)
          </h3>
          <button
            onClick={fetchReport}
            className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            <div className="w-8 h-8 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
            Querying live records...
          </div>
        ) : reportData.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No records match the selected report type and filters.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider sticky top-0">
                {reportType === 'projects' && (
                  <tr>
                    <th className="py-3 px-4">Project ID</th>
                    <th className="py-3 px-4">Project Name</th>
                    <th className="py-3 px-4">College</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Progress</th>
                    <th className="py-3 px-4">Total Fee</th>
                    <th className="py-3 px-4">Paid</th>
                    <th className="py-3 px-4">Remaining</th>
                  </tr>
                )}
                {reportType === 'payments' && (
                  <tr>
                    <th className="py-3 px-4">Payment ID</th>
                    <th className="py-3 px-4">Project</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">UTR / Transaction ID</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                )}
                {reportType === 'revenue' && (
                  <tr>
                    <th className="py-3 px-4">College Name</th>
                    <th className="py-3 px-4">Project Count</th>
                    <th className="py-3 px-4">Total Verified Revenue (INR)</th>
                  </tr>
                )}
                {reportType === 'students' && (
                  <tr>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">College</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Projects</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {reportType === 'projects' && reportData.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">{p.project_code}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{p.project_name}</td>
                    <td className="py-3 px-4">{p.college}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {p.approval_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold">{p.progress_percentage}%</td>
                    <td className="py-3 px-4">₹{parseFloat(p.total_fees).toLocaleString()}</td>
                    <td className="py-3 px-4 text-emerald-600 font-semibold">₹{parseFloat(p.verified_paid_amount).toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-800">₹{parseFloat(p.remaining_amount).toLocaleString()}</td>
                  </tr>
                ))}
                {reportType === 'payments' && reportData.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono">#{p.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{p.project_code}</td>
                    <td className="py-3 px-4">{p.student_name}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">₹{parseFloat(p.amount).toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{p.upi_transaction_id}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.payment_status === 'Verified' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{new Date(p.submitted_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {reportType === 'revenue' && reportData.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">{r.college}</td>
                    <td className="py-3 px-4 font-bold text-blue-600">{r.project_count}</td>
                    <td className="py-3 px-4 font-bold text-emerald-600">₹{parseFloat(r.total_verified_amount).toLocaleString()}</td>
                  </tr>
                ))}
                {reportType === 'students' && reportData.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">{s.full_name}</td>
                    <td className="py-3 px-4 text-slate-500">{s.email}</td>
                    <td className="py-3 px-4">{s.phone}</td>
                    <td className="py-3 px-4">{s.college}</td>
                    <td className="py-3 px-4">{s.department}</td>
                    <td className="py-3 px-4 font-bold text-blue-600">{s.project_count || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
