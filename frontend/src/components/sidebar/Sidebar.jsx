import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  Calendar, 
  Pill, 
  FileText, 
  Receipt, 
  UserCircle,
  Activity,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || 'patient';

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'doctor', 'patient', 'pharmacist'] },
    { label: 'Patients', path: '/patients', icon: Users, roles: ['admin', 'doctor', 'pharmacist'] },
    { label: 'Doctors', path: '/doctors', icon: UserCheck, roles: ['admin', 'doctor', 'patient'] },
    { label: 'Appointments', path: '/appointments', icon: Calendar, roles: ['admin', 'doctor', 'patient'] },
    { label: 'Pharmacy', path: '/pharmacy', icon: Pill, roles: ['admin', 'doctor', 'pharmacist'] },
    { label: 'Billing & Invoices', path: '/billing', icon: Receipt, roles: ['admin', 'doctor', 'pharmacist', 'patient'] },
    { label: 'Medical Reports', path: '/reports', icon: FileText, roles: ['admin', 'doctor', 'patient'] },
    { label: 'My Profile', path: '/profile', icon: UserCircle, roles: ['admin', 'doctor', 'patient', 'pharmacist'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(role));

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          onClick={onClose} 
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 left-0 z-50 h-screen w-64 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 transition-transform duration-300 ease-in-out
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-blue-600 to-teal-400 rounded-xl shadow-lg shadow-blue-500/20">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-blue-400 to-teal-300 bg-clip-text text-transparent">
                MedPulse HMS
              </h1>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Healthcare Operating System</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white lg:hidden">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Badge */}
        <div className="p-4 mx-4 mt-4 rounded-xl bg-slate-800/60 border border-slate-700/50 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">{user?.full_name || 'User'}</p>
            <span className="inline-block px-2 py-0.5 mt-0.5 text-[10px] font-semibold tracking-wide uppercase rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {user?.role || 'Patient'}
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold' 
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'}
                `}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800 text-[11px] text-slate-500 text-center">
          MedPulse v1.0.0 &copy; 2026
        </div>
      </aside>
    </>
  );
};
