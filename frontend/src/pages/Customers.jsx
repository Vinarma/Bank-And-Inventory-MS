import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  History, 
  X, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  Calendar,
  DollarSign
} from 'lucide-react';

export default function Customers() {
  const { 
    customers, 
    createCustomer, 
    updateCustomer, 
    deleteCustomer, 
    getCustomerHistory 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  // History Modal Fields
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyData, setHistoryData] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Format currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  // Filter customers by search term
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAddModal = () => {
    setModalMode('add');
    setSelectedCustomer(null);
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setShowModal(true);
  };

  const openEditModal = (customer) => {
    setModalMode('edit');
    setSelectedCustomer(customer);
    setName(customer.name);
    setPhone(customer.phone);
    setEmail(customer.email);
    setAddress(customer.address || '');
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name || !phone || !email) return;

    const payload = { name, phone, email, address };

    if (modalMode === 'add') {
      const res = await createCustomer(payload);
      if (res.success) setShowModal(false);
    } else {
      const res = await updateCustomer(selectedCustomer._id, payload);
      if (res.success) setShowModal(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      await deleteCustomer(id);
    }
  };

  const openHistoryModal = async (customer) => {
    setSelectedCustomer(customer);
    setLoadingHistory(true);
    setShowHistoryModal(true);
    
    const res = await getCustomerHistory(customer._id);
    if (res.success) {
      setHistoryData(res.data);
    }
    setLoadingHistory(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex justify-between items-center max-sm:flex-col max-sm:items-start max-sm:gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Client <span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue to-neonPurple">Management</span>
          </h1>
          <p className="text-sm text-text-muted mt-1">Manage client billing contacts and histories</p>
        </div>
        <button 
          onClick={openAddModal}
          className="btn-primary"
        >
          <Plus size={16} /> Add Customer
        </button>
      </div>

      {/* Control bar */}
      <div className="glass-card rounded-2xl p-4 flex gap-4 items-center">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="w-5 h-5 text-gray-500" />
          </span>
          <input
            type="text"
            placeholder="Search clients by name, email, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#080c14]/40 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-10 pr-4 text-white text-sm"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase font-bold tracking-widest text-text-muted">
                <th className="p-4">Customer ID</th>
                <th className="p-4">Client Name</th>
                <th className="p-4">Contact Info</th>
                <th className="p-4">Address</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((c) => (
                  <tr key={c._id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="p-4 font-mono text-xs text-text-muted">#{c._id.substring(0, 8)}</td>
                    <td className="p-4 font-bold text-white group-hover:text-neonBlue transition-colors">{c.name}</td>
                    <td className="p-4">
                      <div className="flex flex-col gap-0.5 text-text-secondary">
                        <span className="flex items-center gap-1.5"><Mail size={12} /> {c.email}</span>
                        <span className="flex items-center gap-1.5"><Phone size={12} /> {c.phone}</span>
                      </div>
                    </td>
                    <td className="p-4 text-text-muted max-w-xs truncate">{c.address || 'N/A'}</td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openHistoryModal(c)}
                          title="Purchase History"
                          className="p-2 rounded-lg bg-neonBlue/10 hover:bg-neonBlue/20 text-neonBlue border border-neonBlue/20 hover:border-neonBlue/40 transition-all duration-200"
                        >
                          <History size={14} />
                        </button>
                        <button
                          onClick={() => openEditModal(c)}
                          title="Edit Profile"
                          className="p-2 rounded-lg bg-neonPurple/10 hover:bg-neonPurple/20 text-neonPurple border border-neonPurple/20 hover:border-neonPurple/40 transition-all duration-200"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(c._id)}
                          title="Delete Card"
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/40 transition-all duration-200"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-text-muted text-xs">
                    No client records match the current filter
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Customer Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-[#080c14]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#101622] border border-white/10 rounded-2xl shadow-2xl p-6 relative animate-fade-in">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-6">
              {modalMode === 'add' ? 'Register New Client' : 'Modify Client Info'}
            </h2>
            
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Customer Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <User size={16} className="text-gray-500" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter name"
                    className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Phone Number</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <Phone size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +1-555..."
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <Mail size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. name@mail.com"
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Street Address</label>
                <div className="relative">
                  <span className="absolute top-3 left-3">
                    <MapPin size={16} className="text-gray-500" />
                  </span>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter physical shipping address"
                    rows="3"
                    className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 bg-gradient-to-r from-neonBlue to-neonPurple text-white py-2.5 rounded-xl font-bold text-sm tracking-wide shadow-neonBlue transition-all duration-300"
              >
                {modalMode === 'add' ? 'Register Customer' : 'Commit Modifications'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Customer Purchase History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 bg-[#080c14]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#101622] border border-white/10 rounded-2xl shadow-2xl p-6 relative animate-fade-in max-h-[85vh] flex flex-col">
            <button 
              onClick={() => setShowHistoryModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            
            {/* Header */}
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <History size={20} className="text-neonBlue" />
                Ledger History: {selectedCustomer?.name}
              </h2>
              <p className="text-xs text-text-muted mt-1">Consolidated record of client hardware invoicing</p>
            </div>

            {loadingHistory ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12 gap-3">
                <div className="w-8 h-8 border-2 border-neonBlue/30 border-t-neonBlue rounded-full animate-spin" />
                <span className="text-xs text-text-muted font-semibold uppercase tracking-wider">Retrieving transaction ledger...</span>
              </div>
            ) : historyData ? (
              <div className="flex-grow overflow-y-auto space-y-6 pr-1">
                {/* Billing Summary Cards */}
                <div className="grid grid-cols-3 gap-4 max-sm:grid-cols-1">
                  <div className="bg-[#162032] border border-white/5 p-4 rounded-xl space-y-1">
                    <span className="text-[10px] text-text-muted font-extrabold uppercase tracking-widest">Invoices Count</span>
                    <h3 className="text-lg font-bold text-white">{historyData.transactions.length} sales</h3>
                  </div>
                  <div className="bg-[#162032] border border-white/5 p-4 rounded-xl space-y-1">
                    <span className="text-[10px] text-text-muted font-extrabold uppercase tracking-widest">Total Spent</span>
                    <h3 className="text-lg font-bold text-emerald-400">
                      {formatCurrency(historyData.transactions.reduce((sum, t) => sum + t.totalAmount, 0))}
                    </h3>
                  </div>
                  <div className="bg-[#162032] border border-white/5 p-4 rounded-xl space-y-1">
                    <span className="text-[10px] text-text-muted font-extrabold uppercase tracking-widest">Balance Unpaid</span>
                    <h3 className={`text-lg font-bold ${
                      historyData.transactions.reduce((sum, t) => sum + t.remainingBalance, 0) > 0 ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {formatCurrency(historyData.transactions.reduce((sum, t) => sum + t.remainingBalance, 0))}
                    </h3>
                  </div>
                </div>

                {/* History Table */}
                <div className="border border-white/5 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#162032] border-b border-white/5 text-[9px] uppercase font-bold tracking-widest text-text-muted">
                        <th className="p-3">Invoice ID</th>
                        <th className="p-3">Product</th>
                        <th className="p-3">Total Amount</th>
                        <th className="p-3">Paid</th>
                        <th className="p-3 text-right">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-xs text-text-secondary">
                      {historyData.transactions.length > 0 ? (
                        historyData.transactions.map((t) => (
                          <tr key={t._id} className="hover:bg-white/[0.01] transition-colors">
                            <td className="p-3 font-mono">#{t._id.substring(0, 8)}</td>
                            <td className="p-3 text-white">
                              <span className="font-semibold">{t.quantity}x</span> {t.productName}
                            </td>
                            <td className="p-3 font-mono">{formatCurrency(t.totalAmount)}</td>
                            <td className="p-3 font-mono">{formatCurrency(t.amountPaid)}</td>
                            <td className="p-3 text-right font-mono">
                              {t.remainingBalance > 0 ? (
                                <span className="text-amber-400 font-bold">{formatCurrency(t.remainingBalance)}</span>
                              ) : (
                                <span className="text-emerald-400 font-bold">Paid</span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="p-6 text-center text-text-muted">
                            No purchases logged for this customer
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="flex-grow flex items-center justify-center text-text-muted py-8 text-sm">
                Failed to populate history charts
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
