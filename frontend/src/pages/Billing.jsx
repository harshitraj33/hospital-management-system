import React, { useEffect, useState } from 'react';
import { billingService } from '../services/billingService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import { Modal } from '../components/common/Modal';
import { Toast } from '../components/common/Toast';
import { Pagination } from '../components/common/Pagination';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import { 
  Receipt, 
  Plus, 
  Search, 
  FileText, 
  Download, 
  CheckCircle, 
  Trash2, 
  XCircle,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Billing = () => {
  const { user } = useAuth();
  const isStaff = ['admin', 'doctor', 'pharmacist'].includes(user?.role?.toLowerCase());

  const [invoices, setInvoices] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const [patientsList, setPatientsList] = useState([]);
  const [doctorsList, setDoctorsList] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    invoice_number: '',
    patient_id: '',
    doctor_id: '',
    payment_method: 'Credit Card',
    status: 'Pending',
    due_date: '2026-08-15',
    items: [{ name: 'Consultation Fee', quantity: 1, unit_price: 150, total: 150 }]
  });

  useEffect(() => {
    fetchInvoices();
  }, [page, search, statusFilter]);

  useEffect(() => {
    patientService.getPatients({ limit: 100 }).then(res => setPatientsList(res.items)).catch(() => {});
    doctorService.getDoctors({ limit: 100 }).then(res => setDoctorsList(res.items)).catch(() => {});
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const data = await billingService.getInvoices({
        search,
        status: statusFilter,
        page,
        limit
      });
      setInvoices(data.items);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      setToast({ message: 'Failed to load billing invoices', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setFormData({
      invoice_number: `INV-2026-${Math.floor(100 + Math.random() * 900)}`,
      patient_id: patientsList[0]?.id || '',
      doctor_id: doctorsList[0]?.id || '',
      payment_method: 'Credit Card',
      status: 'Pending',
      due_date: '2026-08-30',
      items: [{ name: 'Consultation Fee', quantity: 1, unit_price: 150, total: 150 }]
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleItemChange = (index, field, val) => {
    const newItems = [...formData.items];
    newItems[index][field] = val;
    if (field === 'quantity' || field === 'unit_price') {
      const q = parseFloat(newItems[index].quantity) || 0;
      const p = parseFloat(newItems[index].unit_price) || 0;
      newItems[index].total = q * p;
    }
    setFormData({ ...formData, items: newItems });
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { name: 'Diagnostic Test', quantity: 1, unit_price: 50, total: 50 }]
    });
  };

  const handleRemoveItem = (index) => {
    if (formData.items.length <= 1) return;
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index)
    });
  };

  const calculateTotals = () => {
    const totalAmount = formData.items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0);
    const tax = totalAmount * 0.06;
    const grandTotal = totalAmount + tax;
    return { totalAmount, tax, grandTotal };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patient_id) {
      setFormError('Please select a patient.');
      return;
    }

    setSubmitting(true);
    const { totalAmount, tax, grandTotal } = calculateTotals();
    const payload = {
      ...formData,
      total_amount: totalAmount,
      tax: tax,
      grand_total: grandTotal
    };

    try {
      await billingService.createInvoice(payload);
      setToast({ message: 'Invoice generated successfully!', type: 'success' });
      setIsModalOpen(false);
      fetchInvoices();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to generate invoice.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await billingService.updateInvoice(id, { status });
      setToast({ message: `Invoice marked as ${status}`, type: 'success' });
      fetchInvoices();
    } catch (err) {
      setToast({ message: 'Failed to update invoice status', type: 'error' });
    }
  };

  const handleDownloadPdf = async (id, invoiceNumber) => {
    try {
      const blob = await billingService.downloadPdf(id);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice_${invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setToast({ message: 'PDF Invoice downloaded!', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to download PDF', type: 'error' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Receipt className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>Billing & Invoices Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Generate patient bills, record payments, and export PDF invoices
          </p>
        </div>

        {isStaff && (
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Generate New Bill</span>
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search invoice #, patient..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500 transition"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500 transition w-full md:w-auto"
        >
          <option value="">All Payment Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Partial">Partial</option>
        </select>
      </div>

      {/* Invoices Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : invoices.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No billing invoices found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-500 font-semibold">
                  <th className="py-3.5 px-4">Invoice #</th>
                  <th className="py-3.5 px-4">Patient (MRN)</th>
                  <th className="py-3.5 px-4">Doctor</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Payment Method</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">{inv.invoice_number}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 dark:text-white">{inv.patient_name}</p>
                      <span className="text-[10px] font-mono text-slate-400">{inv.patient_mrn}</span>
                    </td>
                    <td className="py-3.5 px-4">{inv.doctor_name || 'N/A'}</td>
                    <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">₹{inv.grand_total.toFixed(2)}</td>
                    <td className="py-3.5 px-4 font-medium">{inv.payment_method}</td>
                    <td className="py-3.5 px-4">
                      <Badge variant={inv.status === 'Paid' ? 'green' : inv.status === 'Pending' ? 'red' : 'yellow'}>
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">
                      {isStaff && inv.status !== 'Paid' && (
                        <button
                          onClick={() => handleUpdateStatus(inv.id, 'Paid')}
                          className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[11px] font-bold rounded-lg hover:bg-emerald-100 transition"
                        >
                          Mark Paid
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadPdf(inv.id, inv.invoice_number)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition"
                        title="Download PDF Invoice"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={page}
          totalPages={pages}
          onPageChange={(p) => setPage(p)}
          totalItems={total}
          limit={limit}
        />
      </div>

      {/* Invoice Generator Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Generate Patient Invoice"
        maxWidth="max-w-3xl"
      >
        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 text-rose-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Invoice Number</label>
              <input
                type="text"
                required
                value={formData.invoice_number}
                onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Patient *</label>
              <select
                required
                value={formData.patient_id}
                onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              >
                <option value="">Select patient...</option>
                {patientsList.map(p => (
                  <option key={p.id} value={p.id}>{p.full_name} ({p.mrn})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Attending Doctor</label>
              <select
                value={formData.doctor_id}
                onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              >
                <option value="">Select doctor...</option>
                {doctorsList.map(d => (
                  <option key={d.id} value={d.id}>{d.full_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Payment Method</label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              >
                <option value="Credit Card">Credit Card</option>
                <option value="Cash">Cash</option>
                <option value="Insurance">Insurance</option>
                <option value="UPI">UPI / Digital</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>
          </div>

          {/* Line items editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-bold">Bill Line Items</label>
              <button
                type="button"
                onClick={handleAddItem}
                className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
              >
                + Add Line Item
              </button>
            </div>

            <div className="space-y-2">
              {formData.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Description"
                    value={item.name}
                    onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Qty"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className="w-16 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    step="0.01"
                    min={0}
                    value={item.unit_price}
                    onChange={(e) => handleItemChange(idx, 'unit_price', e.target.value)}
                    className="w-24 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  />
                          <span className="w-20 font-bold text-right">₹{(item.total || 0).toFixed(2)}</span>
                  {formData.items.length > 1 && (
                    <button type="button" onClick={() => handleRemoveItem(idx)} className="p-1 text-rose-500">
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
            <span>Tax (6%): <b>₹{calculateTotals().tax.toFixed(2)}</b></span>
            <span className="text-base font-extrabold text-emerald-600">Grand Total: ₹{calculateTotals().grandTotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 font-semibold rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md"
            >
              {submitting ? 'Generating...' : 'Save & Issue Invoice'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
