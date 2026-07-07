import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Database, 
  RefreshCw, 
  Info, 
  CheckCircle, 
  Server, 
  Cpu, 
  Flame,
  AlertOctagon
} from 'lucide-react';

export default function Settings() {
  const { token, refreshAllData } = useApp();
  const [resetting, setResetting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [msgType, setMsgType] = useState('success');

  const handleResetSeed = async () => {
    if (!window.confirm('WARNING: This will wipe all current transactions, clients, products, and logs, resetting to the default demo data. Do you want to proceed?')) {
      return;
    }

    try {
      setResetting(true);
      setStatusMsg('Wiping and seeding databases...');
      
      const response = await fetch('http://localhost:5000/api/dashboard/reset-seed', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setMsgType('success');
        setStatusMsg('Database restored to default demo dataset successfully.');
        await refreshAllData();
      } else {
        throw new Error(data.error || 'Failed to complete database reset');
      }
    } catch (err) {
      setMsgType('error');
      setStatusMsg(`Reset Error: ${err.message}`);
    } finally {
      setResetting(false);
      setTimeout(() => {
        setStatusMsg('');
      }, 4000);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          System <span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue to-neonPurple">Settings</span>
        </h1>
        <p className="text-sm text-text-muted mt-1">Configure databases, wipe demo logs, and monitor workspace specs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* DB Connection Status Card */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/5">
            <Database className="text-neonBlue" size={20} />
            <h3 className="text-base font-bold text-white">Database Configuration</h3>
          </div>
          
          <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Connection Status:</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Connected
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Primary Database:</span>
              <span className="font-semibold text-white">MySQL (Sequelize)</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Local Fallback:</span>
              <span className="font-semibold text-emerald-400">Enabled</span>
            </div>
          </div>

          <div className="bg-neonBlue/5 border border-neonBlue/10 p-3.5 rounded-xl flex gap-3 text-xs">
            <Info size={16} className="text-neonBlue flex-shrink-0 mt-0.5" />
            <p className="text-text-secondary leading-relaxed">
              The application scans for a MySQL server on port 3306. If unavailable, it activates the local JSON storage adapter, preserving full functionality.
            </p>
          </div>
        </div>

        {/* Database Wipe Reset Card */}
        <div className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-white/5">
              <RefreshCw className="text-amber-500" size={20} />
              <h3 className="text-base font-bold text-white">Workspace Maintenance</h3>
            </div>
            
            <p className="text-xs text-text-secondary leading-relaxed">
              Wipe custom records and re-seed the system database with administrative credentials, default electronic catalog items, test clients, and historic graph sales datasets.
            </p>
          </div>

          <div className="space-y-3">
            <button 
              onClick={handleResetSeed} 
              disabled={resetting}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-red-500 text-white rounded-xl font-bold text-sm shadow-[0_4px_15px_rgba(245,158,11,0.25)] hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-50"
            >
              {resetting ? (
                <>
                  <RefreshCw className="animate-spin" size={16} /> Re-instating Ledger...
                </>
              ) : (
                <>
                  <Flame size={16} /> Factory Reset Workspace
                </>
              )}
            </button>

            {statusMsg && (
              <div className={`flex items-center gap-2 p-3 rounded-xl border text-xs leading-relaxed ${
                msgType === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                {msgType === 'success' ? <CheckCircle size={14} className="flex-shrink-0" /> : <AlertOctagon size={14} className="flex-shrink-0" />}
                <span>{statusMsg}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tech Stack Specs Card */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-white/5">
          <Server className="text-neonPurple" size={20} />
          <h3 className="text-base font-bold text-white">Architecture & Modules</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs leading-relaxed">
          <div className="flex gap-3">
            <Cpu size={18} className="text-neonCyan flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-white mb-0.5">Frontend Client</h4>
              <p className="text-text-secondary">React 19 + Vite, styling using Tailwind Utility Framework, visual charts powered by Recharts, and icons from Lucide.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Server size={18} className="text-neonPurple flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-white mb-0.5">Backend REST APIs</h4>
              <p className="text-text-secondary">Node.js Express controller routing with secure JSON Web Token (JWT) request protections and bcrypt encryption checks.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Database size={18} className="text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-white mb-0.5">Dual-Mode Storage Adapter</h4>
              <p className="text-text-secondary">Structured schemas mapping to relational MySQL. Uses SQLite/JSON drivers for environment-agnostic local fallbacks.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Info size={18} className="text-neonBlue flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-white mb-0.5">Synchronized Inventory Logic</h4>
              <p className="text-text-secondary">Selling products reduces quantities, triggers low stock alerts below 5, and logs audit checks automatically.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
