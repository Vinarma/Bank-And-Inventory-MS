import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plus, 
  Search, 
  CreditCard, 
  X, 
  Calendar, 
  DollarSign, 
  User, 
  Cpu, 
  TrendingUp,
  Receipt,
  ShoppingCart,
  Boxes
} from 'lucide-react';

export default function Transactions() {
  const { 
    transactions, 
    customers, 
    products, 
    createTransaction, 
    updatePayment 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);

  // Add Transaction Form
  const [customerId, setCustomerId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [amountPaid, setAmountPaid] = useState('');

  // Payment Form
  const [paymentAmount, setPaymentAmount] = useState('');

  // Format currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  // Find product price helper
  const getSelectedProductPrice = () => {
    const prod = products.find(p => p._id === productId);
    return prod ? prod.price : 0;
  };

  const getSelectedProductStock = () => {
    const prod = products.find(p => p._id === productId);
    return prod ? prod.quantity : 0;
  };

  const calculateTotal = () => {
    const price = getSelectedProductPrice();
    const qty = parseInt(quantity || 0);
    return price * qty;
  };

  const calculateRemaining = () => {
    const total = calculateTotal();
    const paid = parseFloat(amountPaid || 0);
    return Math.max(0, total - paid);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!customerId || !productId || !quantity || amountPaid === '') return;

    const availableStock = getSelectedProductStock();
    const requestQty = parseInt(quantity);
    if (availableStock < requestQty) {
      alert(`Insufficient stock. Only ${availableStock} units available.`);
      return;
    }

    const payload = {
      customerId,
      productId,
      quantity: requestQty,
      amountPaid: parseFloat(amountPaid)
    };

    const res = await createTransaction(payload);
    if (res.success) {
      setShowAddModal(false);
      setCustomerId('');
      setProductId('');
      setQuantity('1');
      setAmountPaid('');
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) return;

    if (parseFloat(paymentAmount) > selectedTx.remainingBalance) {
      alert('Payment exceeds the remaining balance!');
      return;
    }

    const res = await updatePayment(selectedTx._id, parseFloat(paymentAmount));
    if (res.success) {
      setShowPaymentModal(false);
      setSelectedTx(null);
      setPaymentAmount('');
    }
  };

  const openPaymentModal = (tx) => {
    setSelectedTx(tx);
    setPaymentAmount(tx.remainingBalance.toString());
    setShowPaymentModal(true);
  };

  // Filter transactions
  const filteredTransactions = transactions.filter(t => 
    t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t._id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center max-sm:flex-col max-sm:items-start max-sm:gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Transactions <span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue to-neonPurple">Ledger</span>
          </h1>
          <p className="text-sm text-text-muted mt-1">Record client invoicing, cash intake, and remaining balances</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary"
        >
          <Plus size={16} /> Log New Purchase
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
            placeholder="Search ledger by transaction ID, customer, or product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#080c14]/40 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-10 pr-4 text-white text-sm"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="glass-card rounded-2xl overflow-hidden animate-fade-in">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase font-bold tracking-widest text-text-muted">
                <th className="p-4">Transaction ID</th>
                <th className="p-4">Customer Name</th>
                <th className="p-4">Product Purchased</th>
                <th className="p-4 font-mono">Total Amount</th>
                <th className="p-4 font-mono">Amount Paid</th>
                <th className="p-4 font-mono">Remaining Balance</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((t) => (
                  <tr key={t._id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="p-4 font-mono text-xs text-text-muted">#{t._id.substring(0, 8)}</td>
                    <td className="p-4 font-bold text-white group-hover:text-neonBlue transition-colors">{t.customerName}</td>
                    <td className="p-4 text-text-secondary">
                      <span className="font-semibold text-white">{t.quantity}x</span> {t.productName}
                    </td>
                    <td className="p-4 font-mono font-bold text-white">{formatCurrency(t.totalAmount)}</td>
                    <td className="p-4 font-mono text-emerald-400">{formatCurrency(t.amountPaid)}</td>
                    <td className="p-4">
                      {t.remainingBalance > 0 ? (
                        <span className="px-2.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold font-mono">
                          {formatCurrency(t.remainingBalance)}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                          Fully Paid
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-text-muted text-xs">
                      {new Date(t.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="p-4 text-right">
                      {t.remainingBalance > 0 ? (
                        <button
                          onClick={() => openPaymentModal(t)}
                          className="px-3 py-1.5 rounded-lg bg-neonPurple/10 hover:bg-neonPurple/20 border border-neonPurple/20 hover:border-neonPurple/40 text-neonPurple text-xs font-bold transition-all duration-200"
                        >
                          Receive Payment
                        </button>
                      ) : (
                        <span className="text-text-muted text-xs font-semibold">No Balance</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-text-muted text-xs">
                    No transactions matching search parameters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record New Sale Invoicing Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#080c14]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#101622] border border-white/10 rounded-2xl shadow-2xl p-6 relative animate-fade-in">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Receipt className="text-neonBlue" size={20} />
              Invoice Client Order
            </h2>
            
            <form onSubmit={handleAddSubmit} className="space-y-4">
              {/* Select Customer */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Customer</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <User size={16} className="text-gray-500" />
                  </span>
                  <select
                    required
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm appearance-none"
                  >
                    <option value="" className="bg-[#101622]">-- Select Client Account --</option>
                    {customers.map((c) => (
                      <option key={c._id} value={c._id} className="bg-[#101622]">{c.name} ({c.email})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Select Product */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Product SKU</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Cpu size={16} className="text-gray-500" />
                  </span>
                  <select
                    required
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm appearance-none"
                  >
                    <option value="" className="bg-[#101622]">-- Select Electronic Item --</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id} className="bg-[#101622]" disabled={p.quantity === 0}>
                        {p.name} - {formatCurrency(p.price)} ({p.quantity === 0 ? 'OUT OF STOCK' : `${p.quantity} left`})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quantity and Paid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Quantity</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <Boxes size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="number"
                      required
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Amount Paid ($)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <DollarSign size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      required
                      min="0"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      placeholder="e.g. 500.00"
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Totals Summary */}
              {productId && (
                <div className="bg-[#162032] border border-white/5 p-4 rounded-xl space-y-2.5 text-xs text-text-secondary">
                  <div className="flex justify-between">
                    <span>Retail Price:</span>
                    <span className="text-white font-mono font-semibold">{formatCurrency(getSelectedProductPrice())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Invoiced Total:</span>
                    <span className="text-white font-mono font-extrabold text-sm">{formatCurrency(calculateTotal())}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/5 pt-2.5">
                    <span>Outstanding Balance:</span>
                    <span className={`font-mono font-bold ${calculateRemaining() > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {formatCurrency(calculateRemaining())}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-2 bg-gradient-to-r from-neonBlue to-neonPurple text-white py-2.5 rounded-xl font-bold text-sm tracking-wide shadow-neonBlue transition-all duration-300"
              >
                Inscribe Ledger Sale
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Update Installment Payment Modal */}
      {showPaymentModal && selectedTx && (
        <div className="fixed inset-0 z-50 bg-[#080c14]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#101622] border border-white/10 rounded-2xl shadow-2xl p-6 relative animate-fade-in">
            <button 
              onClick={() => setShowPaymentModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <CreditCard className="text-neonPurple" size={20} />
              Receive Installment
            </h2>
            
            <div className="bg-[#162032] border border-white/5 p-3.5 rounded-xl mb-4 text-xs text-text-secondary space-y-1.5">
              <div>Client: <span className="text-white font-bold">{selectedTx.customerName}</span></div>
              <div>Invoice item: <span className="text-white font-semibold">{selectedTx.quantity}x {selectedTx.productName}</span></div>
              <div>Outstanding balance: <span className="text-amber-400 font-bold font-mono">{formatCurrency(selectedTx.remainingBalance)}</span></div>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Payment Amount ($)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <DollarSign size={16} className="text-gray-500" />
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0.01"
                    max={selectedTx.remainingBalance}
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-neonBlue to-neonPurple text-white py-2.5 rounded-xl font-bold text-sm tracking-wide shadow-neonPurple transition-all duration-300"
              >
                Log Payment installment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
