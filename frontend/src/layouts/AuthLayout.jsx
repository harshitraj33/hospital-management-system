import React from 'react';
import { Outlet } from 'react-router-dom';
import { Activity } from 'lucide-react';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dynamic Background Glow Effect */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-gradient-to-tr from-blue-600 to-teal-400 rounded-2xl shadow-xl shadow-blue-500/20 mb-3">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">MedPulse HMS</h1>
          <p className="text-xs text-slate-400 font-medium mt-1">Enterprise Hospital & Patient Care System</p>
        </div>

        <Outlet />
      </div>
    </div>
  );
};
