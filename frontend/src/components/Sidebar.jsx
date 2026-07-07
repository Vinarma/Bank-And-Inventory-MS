import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  ArrowRightLeft, 
  BarChart3, 
  Settings, 
  LogOut,
  Cpu
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Sidebar({ currentPage, setCurrentPage }) {
  const { stats, logout, user } = useApp();
  const lowStockCount = stats?.lowStockAlerts || 0;

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'customers', name: 'Customers', icon: Users },
    { id: 'inventory', name: 'Inventory', icon: Package, badge: lowStockCount > 0 ? lowStockCount : null },
    { id: 'transactions', name: 'Transactions', icon: ArrowRightLeft },
    { id: 'reports', name: 'Reports', icon: BarChart3 },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  // Helper to extract initials for profile avatar
  const getInitials = (name) => {
    if (!name) return 'AD';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="w-[260px] max-lg:w-[80px] h-screen fixed top-0 left-0 bg-[#101622] border-r border-white/5 flex flex-col p-6 max-lg:p-4 z-50 shadow-[4px_0_24px_rgba(0,0,0,0.3)] transition-all duration-300">
      {/* Brand Header */}
      <div className="flex items-center gap-3 pb-6 border-b border-white/5 mb-6 max-lg:justify-center">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-neonBlue to-neonPurple p-[1px] flex items-center justify-center flex-shrink-0 shadow-neonBlue">
          <div className="w-full h-full rounded-xl bg-darkSurface flex items-center justify-center">
            <Cpu size={18} className="text-neonBlue" />
          </div>
        </div>
        <div className="flex flex-col max-lg:hidden overflow-hidden">
          <h2 className="text-sm font-extrabold text-white tracking-wider">
            ELECTRO<span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue to-neonPurple">BANK</span>
          </h2>
          <span className="text-[10px] text-text-muted font-bold tracking-widest uppercase">System Hub</span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 flex flex-col gap-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                isActive 
                  ? 'bg-gradient-to-r from-neonBlue/10 to-neonPurple/10 border border-neonPurple/20 text-white font-semibold shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/[0.02] border border-transparent'
              }`}
            >
              {/* Active neon highlight bar */}
              {isActive && (
                <div className="absolute left-0 top-1/4 bottom-1/4 w-[3px] bg-gradient-to-b from-neonBlue to-neonPurple rounded-r-md" />
              )}
              <Icon 
                size={18} 
                className={`transition-colors duration-200 ${isActive ? 'text-neonBlue' : 'text-gray-400 group-hover:text-white'}`} 
              />
              <span className="text-sm font-medium tracking-wide max-lg:hidden">{item.name}</span>
              
              {/* Badge indicator */}
              {item.badge !== null && item.badge !== undefined && (
                <span className="absolute right-4 px-2 py-0.5 rounded-md bg-red-500/20 border border-red-500/40 text-red-400 font-extrabold text-[10px] tracking-wide shadow-[0_2px_10px_rgba(239,68,68,0.2)] max-lg:top-1 max-lg:right-1">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Profile Footer Panel */}
      <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-3 max-lg:flex-col">
        <div className="flex items-center gap-3 overflow-hidden max-lg:hidden">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-neonPurple to-pink-500 flex items-center justify-center text-white font-extrabold text-xs shadow-md border border-white/10 flex-shrink-0">
            {getInitials(user?.name)}
          </div>
          <div className="flex flex-col overflow-hidden">
            <h4 className="text-xs font-bold text-white truncate">{user?.name || 'Admin Director'}</h4>
            <span className="text-[10px] text-text-muted font-semibold truncate capitalize">{user?.role || 'Administrator'}</span>
          </div>
        </div>
        
        {/* Logout Button */}
        <button
          onClick={logout}
          title="Sign Out"
          className="p-2.5 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200"
        >
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
}
