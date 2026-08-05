import React, { useEffect, useState } from 'react';
import { reportService } from '../services/reportService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import { Modal } from '../components/common/Modal';
import { Toast } from '../components/common/Toast';
import { Pagination } from '../components/common/Pagination';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import { 
  FileText, 
  Plus, 
  Search, 
  Stethoscope, 
  Pill, 
  Trash2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const MedicalReports = () => {
  const { user } = useAuth();
  const isDoctorOrAdmin = ['admin', 'doctor'].includes(user?.role?.toLowerCase());

  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const [patientsList, setPatientsList] = useState([]);
  const [doctorsList, setDoctorsList] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    report_code: '',
    patient_id: '',
    doctor_id: '',
    diagnosis: '',
    symptoms: '',
    prescriptions: [{ medicine_name: 'Amoxicillin 500mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '5 days' }],
    lab_tests: 'CBC, Chest X-Ray',
    doctor_notes: '',
    follow_up_date: '2026-08-15'
  });

  useEffect(() => {
    fetchReports();
  }, [page, search]);

  useEffect(() => {
    patientService.getPatients({ limit: 100 }).then(res => setPatientsList(res.items)).catch(() => {});
    doctorService.getDoctors({ limit: 100 }).then(res => setDoctorsList(res.items)).catch(() => {});
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await reportService.getReports({ search, page, limit });
      setReports(data.items);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      setToast({ message: 'Failed to load medical reports', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setFormData({
      report_code: `REP-${Math.floor(100 + Math.random() * 900)}`,
      patient_id: patientsList[0]?.id || '',
      doctor_id: doctorsList[0]?.id || '',
      diagnosis: '',
      symptoms: '',
      prescriptions: [{ medicine_name: 'Amoxicillin 500mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '5 days' }],
      lab_tests: '',
      doctor_notes: '',
      follow_up_date: '2026-08-15'
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patient_id || !formData.doctor_id || !formData.diagnosis) {
      setFormError('Please complete diagnosis, patient, and doctor fields.');
      return;
    }

    setSubmitting(true);
    const payload = {
      ...formData,
      symptoms: formData.symptoms ? formData.symptoms.split(',').map(s => s.trim()) : [],
      lab_tests: formData.lab_tests ? formData.lab_tests.split(',').map(s => s.trim()) : []
    };

    try {
      await reportService.createReport(payload);
      setToast({ message: 'Medical report recorded!', type: 'success' });
      setIsModalOpen(false);
      fetchReports();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to record report.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete medical report record?')) return;
    try {
      await reportService.deleteReport(id);
      setToast({ message: 'Report deleted', type: 'success' });
      fetchReports();
    } catch (err) {
      setToast({ message: 'Failed to delete report', type: 'error' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>Clinical Reports & Diagnoses</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review patient medical histories, lab results, and prescription notes
          </p>
        </div>

        {isDoctorOrAdmin && (
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-600/20 transition flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Medical Report</span>
          </button>
        )}
      </div>

      {/* Search */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search report code, diagnosis, patient..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-blue-500 transition"
          />
        </div>
      </div>

      {/* Reports Grid */}
      {loading ? (
        <LoadingSpinner />
      ) : reports.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          No clinical reports recorded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reports.map((rep) => (
            <div key={rep.id} className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400">{rep.report_code}</span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{rep.patient_name} ({rep.patient_mrn})</h3>
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium">{rep.created_at?.split('T')[0]}</span>
                </div>

                <div className="py-4 space-y-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-400">Diagnosis:</span>
                    <p className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">{rep.diagnosis}</p>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-400">Attending Physician:</span>
                    <p className="font-medium text-slate-700 dark:text-slate-300">{rep.doctor_name}</p>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-400">Prescriptions:</span>
                    <div className="space-y-1 mt-1">
                      {(rep.prescriptions || []).map((p, idx) => (
                        <div key={idx} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{p.medicine_name} ({p.dosage})</span>
                          <span className="text-slate-500">{p.frequency} • {p.duration}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {isDoctorOrAdmin && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button
                    onClick={() => handleDelete(rep.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
                    title="Delete Record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={pages}
        onPageChange={(p) => setPage(p)}
        totalItems={total}
        limit={limit}
      />

      {/* Add Report Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Medical Diagnosis & Prescriptions"
        maxWidth="max-w-2xl"
      >
        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 text-rose-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <div>
              <label className="block font-semibold mb-1">Doctor *</label>
              <select
                required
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
          </div>

          <div>
            <label className="block font-semibold mb-1">Primary Diagnosis *</label>
            <input
              type="text"
              required
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              placeholder="Acute Bronchitis / Essential Hypertension"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Symptoms Observed (comma separated)</label>
            <input
              type="text"
              value={formData.symptoms}
              onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
              placeholder="High Fever, Persistent Cough, Fatigue"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Requested Lab Tests</label>
            <input
              type="text"
              value={formData.lab_tests}
              onChange={(e) => setFormData({ ...formData, lab_tests: e.target.value })}
              placeholder="CBC, Lipid Profile, Chest X-Ray"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
            />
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
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md"
            >
              {submitting ? 'Recording...' : 'Save Medical Report'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
