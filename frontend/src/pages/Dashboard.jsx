import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboardService';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  DollarSign, 
  AlertTriangle, 
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4'];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-teal-500 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-3">
              <Activity className="w-3.5 h-3.5" />
              <span>Real-Time Clinical Overview</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Good day, {user?.full_name || 'Healthcare Professional'}!
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-xl">
              Aarogya Hospital Management System is active. You have {stats?.scheduled_appointments || 0} scheduled appointments today.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {user?.role?.toLowerCase() !== 'doctor' && (
              <button
                onClick={() => navigate('/appointments')}
                className="px-4 py-2.5 bg-white text-blue-600 font-bold text-xs rounded-xl hover:bg-blue-50 shadow-md transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Book Appointment</span>
              </button>
            )}
            <button
              onClick={() => navigate('/patients')}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 backdrop-blur-md transition flex items-center gap-2"
            >
              <span>View Patients</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Registered Patients"
          value={stats?.total_patients || 0}
          icon={Users}
          color="blue"
          subtext="Active electronic records"
        />
        <StatCard
          title="Active Doctors"
          value={stats?.total_doctors || 0}
          icon={UserCheck}
          color="emerald"
          subtext="Across 6 departments"
        />
        <StatCard
          title="Total Appointments"
          value={stats?.total_appointments || 0}
          icon={Calendar}
          color="violet"
          subtext={`${stats?.scheduled_appointments || 0} Scheduled`}
        />
        <StatCard
          title="Hospital Revenue"
          value={`₹${stats?.total_revenue?.toLocaleString('en-IN') || '0.00'}`}
          icon={DollarSign}
          color="amber"
          subtext={`${stats?.low_stock_medicines || 0} Low Stock Alerts`}
        />
      </div>

      {/* Analytics & Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Distribution Bar Chart */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Doctors by Department</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Specialist distribution across medical units</p>
            </div>
            <Badge variant="blue">Updated Live</Badge>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.doctors_by_dept || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {(stats?.doctors_by_dept || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Inventory & System Status */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Pharmacy Alerts</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Medicine inventory status monitor</p>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500 text-white">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-amber-900 dark:text-amber-200">Low Stock Medicines</p>
                    <p className="text-[11px] text-amber-700 dark:text-amber-400">{stats?.low_stock_medicines || 0} items need reorder</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/pharmacy')}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold rounded-lg transition"
                >
                  Restock
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-500 text-white">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">Total Medicines</p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400">{stats?.total_pharmacy_items || 0} total SKU items</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>Database Status: <span className="font-semibold text-emerald-500">Online</span></span>
            <span>MongoDB Motor Engine</span>
          </div>
        </div>
      </div>

      {/* Recent Appointments Table */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Appointments</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Latest scheduled clinical consultations</p>
          </div>
          <button
            onClick={() => navigate('/appointments')}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-semibold">
                <th className="pb-3 px-3">Code</th>
                <th className="pb-3 px-3">Patient</th>
                <th className="pb-3 px-3">Doctor</th>
                <th className="pb-3 px-3">Date & Time</th>
                <th className="pb-3 px-3">Department</th>
                <th className="pb-3 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {(stats?.recent_appointments || []).map((apt) => (
                <tr key={apt.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-mono font-semibold text-blue-600 dark:text-blue-400">{apt.appointment_code}</td>
                  <td className="py-3 px-3 font-semibold">{apt.patient_name}</td>
                  <td className="py-3 px-3">{apt.doctor_name}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{apt.appointment_date} ({apt.appointment_time})</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-medium">{apt.department}</td>
                  <td className="py-3 px-3 text-right">
                    <Badge variant={
                      apt.status === 'Completed' ? 'green' :
                      apt.status === 'Scheduled' ? 'blue' :
                      apt.status === 'Cancelled' ? 'red' : 'yellow'
                    }>
                      {apt.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
