import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Inventory from './pages/Inventory';
import Transactions from './pages/Transactions';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Toast from './components/Toast';
import { useApp } from './context/AppContext';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { user, toasts, removeToast, loading } = useApp();

  // If user session is checking and no user, show loading screen
  if (loading && !user) {
    return (
      <div className="min-h-screen bg-[#080c14] flex flex-col items-center justify-center text-white gap-4">
        <div className="w-12 h-12 border-4 border-neonPurple/30 border-t-neonPurple rounded-full animate-spin shadow-neonPurple" />
        <span className="text-sm font-semibold tracking-wider text-text-muted animate-pulse uppercase">
          Syncing secure ledger...
        </span>
      </div>
    );
  }

  // Redirect to Login if no active session
  if (!user) {
    return (
      <>
        <Login />
        {/* Floating Toasts */}
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3">
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              type={toast.type}
              message={toast.message}
              onClose={() => removeToast(toast.id)}
            />
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="app-container bg-[#080c14] min-h-screen flex text-white relative">
      {/* Sidebar Navigation */}
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {/* Main Content Area */}
      <main className="main-content flex-1 ml-[260px] max-lg:ml-[80px] p-10 max-sm:p-6 min-h-screen overflow-y-auto">
        <div className="max-w-7xl mx-auto w-full space-y-8">
          {/* Render pages dynamically */}
          {currentPage === 'dashboard' && <Dashboard />}
          {currentPage === 'customers' && <Customers />}
          {currentPage === 'inventory' && <Inventory />}
          {currentPage === 'transactions' && <Transactions />}
          {currentPage === 'reports' && <Reports />}
          {currentPage === 'settings' && <Settings />}
        </div>
      </main>

      {/* Floating Toasts Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full px-4 sm:px-0">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            type={toast.type}
            message={toast.message}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </div>
  );
}
