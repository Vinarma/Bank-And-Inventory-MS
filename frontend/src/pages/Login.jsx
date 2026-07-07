import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, Mail, Cpu } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading } = useApp();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    await login(email, password);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#080c14] overflow-hidden px-4">
      {/* Background Neon Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-glow-purple pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[350px] h-[350px] rounded-full bg-glow-blue pointer-events-none" />

      {/* Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)`,
          backgroundSize: '30px 30px'
        }}
      />

      {/* Glassmorphic Login Box */}
      <div className="relative w-full max-w-md glass-card rounded-2xl p-8 border border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-10 animate-fade-in">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-neonBlue to-neonPurple p-[1px] shadow-neonPurple flex items-center justify-center mb-3">
            <div className="w-full h-full rounded-2xl bg-darkSurface flex items-center justify-center">
              <Cpu className="w-8 h-8 text-neonPurple animate-pulse" />
            </div>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white mt-2">
            ELECTRO<span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue to-neonPurple">BANK</span>
          </h1>
          <p className="text-xs text-text-muted mt-1 uppercase tracking-widest font-semibold">
            Inventory & Transactions Hub
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Mail className="w-5 h-5 text-gray-500" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@electrobank.com"
                required
                className="w-full bg-[#121a2c]/40 border border-white/5 focus:border-neonPurple/50 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 text-sm"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Lock className="w-5 h-5 text-gray-500" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[#121a2c]/40 border border-white/5 focus:border-neonPurple/50 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 text-sm"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full relative group overflow-hidden bg-gradient-to-r from-neonBlue to-neonPurple hover:from-neonBlue hover:to-neonPurple text-white py-3 px-4 rounded-xl font-bold text-sm tracking-wide shadow-neonBlue transition-all duration-300 transform hover:-translate-y-[1px] active:translate-y-[1px] disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Connecting Secure Ledger...
              </span>
            ) : (
              'Enter Command Center'
            )}
          </button>
        </form>

        {/* Guest Credentials Tip */}
        <div className="mt-8 pt-6 border-t border-white/5 text-center text-xs text-text-muted">
          <p>Demo Admin Login Key:</p>
          <p className="font-mono text-neonBlue mt-1">admin@electrobank.com / admin123</p>
        </div>
      </div>
    </div>
  );
}
