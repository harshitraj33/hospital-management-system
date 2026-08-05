import React, { useEffect, useState } from 'react';
import { appointmentService } from '../services/appointmentService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import { Modal } from '../components/common/Modal';
import { Toast } from '../components/common/Toast';
import { Pagination } from '../components/common/Pagination';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { 
  Calendar, 
  Plus, 
  Search, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Edit,
  Trash2,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  // Lookup lists for form selects
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [patientsList, setPatientsList] = useState([]);
  const [doctorsList, setDoctorsList] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    patient_id: '',
    department: '',
    doctor_id: '',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '10:00 AM',
    reason: 'General Health Consultation / Annual Checkup',
    type: 'Consultation',
    status: 'Scheduled',
    notes: ''
  });

  const [symptomExplanation, setSymptomExplanation] = useState('');
  const [suggestedDepartment, setSuggestedDepartment] = useState(null);

  const reasonOptions = [
    'General Health Consultation / Annual Checkup',
    'Chest Pain, Palpitations & Cardiovascular Symptoms',
    'Severe Headache, Migraine & Numbness',
    'Joint Pain, Bone Fracture & Mobility Issue',
    'Fever, Cough, Cold & Child Health Care',
    'Skin Rash, Acne, Allergy & Infection',
    'Tumor, Chronic Mass & Special Care'
  ];

  const handleSymptomAnalysis = (text) => {
    setSymptomExplanation(text);
    const lower = text.toLowerCase();
    
    let rec = null;
    if (lower.includes('chest') || lower.includes('heart') || lower.includes('palpitation') || lower.includes('bp') || lower.includes('blood pressure') || lower.includes('cardio')) {
      rec = { name: 'Cardiology', reason: 'Detected cardiovascular / heart symptoms.' };
    } else if (lower.includes('headache') || lower.includes('brain') || lower.includes('dizzy') || lower.includes('nerve') || lower.includes('seizure') || lower.includes('paralysis')) {
      rec = { name: 'Neurology', reason: 'Detected neurological / nerve symptoms.' };
    } else if (lower.includes('bone') || lower.includes('joint') || lower.includes('fracture') || lower.includes('knee') || lower.includes('back pain') || lower.includes('spine')) {
      rec = { name: 'Orthopedics', reason: 'Detected musculoskeletal / bone & joint symptoms.' };
    } else if (lower.includes('child') || lower.includes('baby') || lower.includes('kid') || lower.includes('pediatric') || lower.includes('infant')) {
      rec = { name: 'Pediatrics', reason: 'Detected pediatric / child health symptoms.' };
    } else if (lower.includes('skin') || lower.includes('rash') || lower.includes('itching') || lower.includes('acne') || lower.includes('dermat')) {
      rec = { name: 'Dermatology', reason: 'Detected dermatological / skin condition symptoms.' };
    } else if (lower.includes('cancer') || lower.includes('tumor') || lower.includes('lump') || lower.includes('chemo')) {
      rec = { name: 'Oncology', reason: 'Detected specialized oncology / tumor symptoms.' };
    } else if (text.trim().length > 3) {
      rec = { name: 'General Medicine', reason: 'Broad medical consultation recommended.' };
    }

    setSuggestedDepartment(rec);
  };

  const applySuggestedDepartment = (deptName) => {
    const matchingDoc = doctorsList.find(d => d.department === deptName);
    setFormData(prev => ({
      ...prev,
      department: deptName,
      doctor_id: matchingDoc?.id || ''
    }));
    setToast({ message: `Applied suggested department: ${deptName}`, type: 'success' });
  };

  useEffect(() => {
    fetchAppointments();
  }, [page, search, statusFilter]);

  useEffect(() => {
    // Only fetch patient list for admin/doctor — patients only see themselves
    const isPatientRole = user?.role?.toLowerCase() === 'patient';
    if (!isPatientRole) {
      patientService.getPatients({ limit: 100 }).then(res => setPatientsList(res.items)).catch(() => {});
    }
    doctorService.getDoctors({ limit: 100 }).then(res => setDoctorsList(res.items)).catch(() => {});
  }, [user?.role]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const data = await appointmentService.getAppointments({
        search,
        status: statusFilter,
        page,
        limit
      });
      setAppointments(data.items);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      setToast({ message: 'Failed to load appointments list', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    const isPatientUser = user?.role?.toLowerCase() === 'patient';
    setFormData({
      // For patients: use 'self' as a sentinel; backend will use current_user's name
      patient_id: isPatientUser ? 'self' : (patientsList[0]?.id || ''),
      patient_name_override: isPatientUser ? (user?.full_name || '') : '',
      department: '',
      doctor_id: '',
      appointment_date: new Date().toISOString().split('T')[0],
      appointment_time: '10:00 AM',
      reason: 'General Health Consultation / Annual Checkup',
      type: 'Consultation',
      status: 'Scheduled',
      notes: ''
    });
    setSymptomExplanation('');
    setSuggestedDepartment(null);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isPatientUser = user?.role?.toLowerCase() === 'patient';

    if (!formData.department) {
      setFormError('Please select a department first.');
      return;
    }
    if (!formData.doctor_id) {
      setFormError('Please select a doctor from the chosen department.');
      return;
    }
    if (!isPatientUser && !formData.patient_id) {
      setFormError('Please select a patient.');
      return;
    }

    // Build the payload — for patient self-booking, strip patient_id so backend uses current_user
    const payload = { ...formData };
    if (isPatientUser) {
      delete payload.patient_id;
      delete payload.patient_name_override;
    }

    setSubmitting(true);
    try {
      await appointmentService.createAppointment(payload);
      setToast({ message: 'Appointment booked successfully! ✓', type: 'success' });
      setIsModalOpen(false);
      fetchAppointments();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await appointmentService.updateAppointment(id, { status: newStatus });
      setToast({ message: `Appointment marked as ${newStatus}`, type: 'success' });
      fetchAppointments();
    } catch (err) {
      setToast({ message: 'Failed to update status', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    setConfirmDelete({ open: true, id });
  };

  const doDelete = async () => {
    try {
      await appointmentService.deleteAppointment(confirmDelete.id);
      setToast({ message: 'Appointment deleted', type: 'success' });
      fetchAppointments();
    } catch (err) {
      setToast({ message: 'Failed to delete appointment', type: 'error' });
    } finally {
      setConfirmDelete({ open: false, id: null });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
      <ConfirmDialog
        isOpen={confirmDelete.open}
        onClose={() => setConfirmDelete({ open: false, id: null })}
        onConfirm={doDelete}
        title="Cancel Appointment"
        message="Are you sure you want to cancel and delete this appointment booking?"
        confirmLabel="Yes, Cancel"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <span>Appointment Scheduling</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Book consultations, manage doctor schedules, and track visit status
          </p>
        </div>

        {user?.role?.toLowerCase() !== 'doctor' && (
          <button
            onClick={handleOpenModal}
            className="px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-violet-600/20 transition flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Book New Appointment</span>
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search patient, doctor, code..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-violet-500 transition"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-violet-500 transition w-full md:w-auto"
        >
          <option value="">All Statuses</option>
          <option value="Scheduled">Scheduled</option>
          <option value="In-Progress">In-Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Appointments Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : appointments.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No appointment bookings found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-500 font-semibold">
                  <th className="py-3.5 px-4">Code</th>
                  <th className="py-3.5 px-4">Patient Name</th>
                  <th className="py-3.5 px-4">Assigned Doctor</th>
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Type / Reason</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                {appointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-violet-600 dark:text-violet-400">{apt.appointment_code}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{apt.patient_name}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold">{apt.doctor_name}</p>
                      <span className="text-[10px] text-slate-400">{apt.department}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{apt.appointment_date} @ {apt.appointment_time}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{apt.type}:</span> {apt.reason}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={
                        apt.status === 'Completed' ? 'green' :
                        apt.status === 'Scheduled' ? 'blue' :
                        apt.status === 'In-Progress' ? 'yellow' : 'red'
                      }>
                        {apt.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">
                      {apt.status === 'Scheduled' && (
                        <button
                          onClick={() => handleUpdateStatus(apt.id, 'Completed')}
                          className="px-2 py-1 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 text-[11px] font-bold rounded-lg hover:bg-emerald-100 transition"
                          title="Mark Complete"
                        >
                          Complete
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(apt.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
                        title="Cancel"
                      >
                        <Trash2 className="w-4 h-4" />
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

      {/* Booking Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Schedule Clinical Appointment"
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
              {user?.role?.toLowerCase() === 'patient' ? (
                // Patient users: locked to themselves — no other patients visible
                <div>
                  <label className="block font-semibold mb-1">Patient</label>
                  <div className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                      {user?.full_name?.charAt(0) || 'P'}
                    </span>
                    <span className="font-semibold">{user?.full_name} <span className="font-normal text-slate-400">(You)</span></span>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block font-semibold mb-1">Select Patient *</label>
                  <select
                    required
                    value={formData.patient_id}
                    onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                  >
                    <option value="">Select a patient...</option>
                    {patientsList.map(p => (
                      <option key={p.id} value={p.id}>{p.full_name} ({p.mrn})</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold mb-1">1. Select Department *</label>
              <select
                required
                value={formData.department}
                onChange={(e) => {
                  const newDept = e.target.value;
                  const matchingDoc = doctorsList.find(d => d.department === newDept);
                  setFormData({ 
                    ...formData, 
                    department: newDept,
                    doctor_id: matchingDoc?.id || ''
                  });
                }}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              >
                <option value="">-- Choose Department First --</option>
                {['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General Medicine', 'Dermatology', 'Oncology'].map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">2. Assigned Doctor in Department *</label>
            <select
              required
              disabled={!formData.department}
              value={formData.doctor_id}
              onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
              className={`w-full px-3 py-2 border rounded-xl transition ${
                !formData.department 
                  ? 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white'
              }`}
            >
              {!formData.department ? (
                <option value="">-- Please Select a Department First --</option>
              ) : doctorsList.filter(d => d.department === formData.department).length === 0 ? (
                <option value="">No available doctors in {formData.department}</option>
              ) : (
                <>
                  <option value="">Select a doctor from {formData.department}...</option>
                  {doctorsList
                    .filter(d => d.department === formData.department)
                    .map(d => (
                      <option key={d.id} value={d.id}>{d.full_name} — {d.specialization}</option>
                    ))}
                </>
              )}
            </select>
            {!formData.department && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-medium">
                * Select a department above to unlock assigned doctor selection.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Appointment Date</label>
              <input
                type="date"
                required
                value={formData.appointment_date}
                onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Time Slot</label>
              <select
                value={formData.appointment_time}
                onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
              >
                {['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3 p-3.5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <div>
              <label className="block font-semibold mb-1 text-slate-900 dark:text-white">Reason for Visit *</label>
              <select
                required
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
              >
                {reasonOptions.map((r, idx) => (
                  <option key={idx} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-slate-900 dark:text-white flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  Describe Your Symptoms / Medical Condition (Optional)
                </span>
                <span className="text-[10px] text-blue-500 font-normal">Smart Department Suggester</span>
              </label>
              <textarea
                rows={2}
                value={symptomExplanation}
                onChange={(e) => handleSymptomAnalysis(e.target.value)}
                placeholder="e.g. I have been feeling sharp chest pain with high blood pressure and palpitations..."
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            {suggestedDepartment && (
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-between animate-fade-in">
                <div>
                  <p className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Recommended Department: <span className="underline uppercase tracking-wide">{suggestedDepartment.name}</span>
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{suggestedDepartment.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => applySuggestedDepartment(suggestedDepartment.name)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold rounded-lg shadow-sm transition shrink-0"
                >
                  Select {suggestedDepartment.name}
                </button>
              </div>
            )}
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
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl shadow-md"
            >
              {submitting ? 'Booking...' : 'Confirm Appointment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
