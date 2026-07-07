import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  DollarSign, 
  Users, 
  Package, 
  ArrowRightLeft, 
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  ChevronRight,
  TrendingDown,
  ShoppingBag,
  CreditCard
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

export default function Dashboard() {
  const { stats, charts, loading, error, refreshAllData } = useApp();

  // Loading Screen
  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="animate-spin text-neonPurple" size={32} />
        <p className="text-sm font-semibold tracking-wider text-text-muted uppercase">Syncing Dashboard telemetry...</p>
      </div>
    );
  }

  // Error Screen
  if (error && !stats) {
    return (
      <div className="flex flex-col items-center justify-center max-w-md mx-auto h-[60vh] text-center gap-4 glass-card p-8 rounded-2xl border-red-500/20">
        <AlertTriangle size={48} className="text-red-500 animate-bounce" />
        <h3 className="text-lg font-bold text-white">System Sync Failure</h3>
        <p className="text-sm text-text-muted">{error}</p>
        <button onClick={refreshAllData} className="mt-4 px-6 py-2 bg-gradient-to-r from-neonBlue to-neonPurple text-white rounded-xl font-bold flex items-center gap-2 shadow-neonPurple">
          <RefreshCw size={16} /> Re-verify Node Link
        </button>
      </div>
    );
  }

  const {
    totalCustomers = 0,
    totalProducts = 0,
    totalTransactions = 0,
    totalRevenue = 0,
    totalPaid = 0,
    totalBalance = 0,
    lowStockAlerts = 0,
    recentSales = []
  } = stats || {};

  const {
    monthlyRevenue = [],
    productSalesDistribution = [],
    inventoryStatus = []
  } = charts || {};

  // Formatter for currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  // Pie chart colors
  const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Header Row */}
      <div className="flex justify-between items-center max-sm:flex-col max-sm:items-start max-sm:gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            System <span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue to-neonPurple">Telemetry</span>
          </h1>
          <p className="text-sm text-text-muted mt-1">Real-time electronics retail logistics & transactions</p>
        </div>
        <button 
          onClick={refreshAllData} 
          className="flex items-center gap-2 px-4 py-2 bg-[#121a2c]/50 hover:bg-[#121a2c]/80 border border-white/5 hover:border-white/10 rounded-xl transition-all duration-200 text-xs font-bold uppercase tracking-wider text-neonBlue"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Force Refresh
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-glow-blue rounded-full pointer-events-none opacity-50" />
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold tracking-widest text-text-muted uppercase">Gross Sales Value</span>
              <h2 className="text-2xl font-bold text-white tracking-tight group-hover:text-glow-blue transition-all duration-300">
                {formatCurrency(totalRevenue)}
              </h2>
            </div>
            <div className="w-10 h-10 rounded-xl bg-neonBlue/10 border border-neonBlue/20 flex items-center justify-center">
              <DollarSign size={20} className="text-neonBlue" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <TrendingUp size={14} />
            <span>Cash Received: {formatCurrency(totalPaid)}</span>
          </div>
        </div>

        {/* Total Transactions */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-glow-purple rounded-full pointer-events-none opacity-50" />
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold tracking-widest text-text-muted uppercase">Transactions Logged</span>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {totalTransactions}
              </h2>
            </div>
            <div className="w-10 h-10 rounded-xl bg-neonPurple/10 border border-neonPurple/20 flex items-center justify-center">
              <ArrowRightLeft size={20} className="text-neonPurple" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-text-muted">
            <span>Outstanding Debt: </span>
            <span className={totalBalance > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
              {formatCurrency(totalBalance)}
            </span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-glow-blue rounded-full pointer-events-none opacity-50" />
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold tracking-widest text-text-muted uppercase">Active Clients</span>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {totalCustomers}
              </h2>
            </div>
            <div className="w-10 h-10 rounded-xl bg-neonCyan/10 border border-neonCyan/20 flex items-center justify-center">
              <Users size={20} className="text-neonCyan" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-text-muted">
            <span>Customer contacts registered</span>
          </div>
        </div>

        {/* Low Stock Warnings */}
        <div className={`glass-card rounded-2xl p-6 relative overflow-hidden group transition-all duration-300 ${
          lowStockAlerts > 0 ? 'border-red-500/20 bg-red-500/[0.02]' : ''
        }`}>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold tracking-widest text-text-muted uppercase">Low Stock Warnings</span>
              <h2 className={`text-2xl font-bold tracking-tight ${
                lowStockAlerts > 0 ? 'text-red-400' : 'text-white'
              }`}>
                {lowStockAlerts}
              </h2>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              lowStockAlerts > 0 ? 'bg-red-500/10 border border-red-500/20' : 'bg-white/[0.03] border border-white/5'
            }`}>
              <AlertTriangle size={20} className={lowStockAlerts > 0 ? 'text-red-400 animate-pulse' : 'text-text-muted'} />
            </div>
          </div>
          <div className={`mt-4 flex items-center gap-2 text-xs font-semibold ${
            lowStockAlerts > 0 ? 'text-red-400' : 'text-text-muted'
          }`}>
            <span>{lowStockAlerts > 0 ? 'Urgent reorders required' : 'Catalog quantities healthy'}</span>
          </div>
        </div>
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gross Revenue Curve Chart (Area Chart) */}
        <div className="glass-card rounded-2xl p-6 lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Revenue Stream Ledger</h3>
            <p className="text-xs text-text-muted mt-1">Monthly Gross Retail Sales Revenue vs Payments Collected</p>
          </div>
          <div className="w-full h-80">
            {monthlyRevenue && monthlyRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPayments" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#162032', 
                      borderColor: 'rgba(255,255,255,0.08)',
                      borderRadius: '12px', 
                      color: '#fff',
                      fontSize: '12px'
                    }}
                    formatter={(value) => [`$${value.toLocaleString()}`, null]}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                  <Area name="Sales Revenue" type="monotone" dataKey="revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
                  <Area name="Cash Collected" type="monotone" dataKey="payments" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorPayments)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-text-muted">
                <ArrowRightLeft className="w-8 h-8 mb-2 opacity-50" />
                <span className="text-xs">No ledger history detected</span>
              </div>
            )}
          </div>
        </div>

        {/* Product Category Distribution Chart */}
        <div className="glass-card rounded-2xl p-6 flex flex-col space-y-4">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Sales Distribution</h3>
            <p className="text-xs text-text-muted mt-1">Quantity of electronics categories sold</p>
          </div>
          <div className="flex-1 flex items-center justify-center relative min-h-[220px]">
            {productSalesDistribution && productSalesDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={productSalesDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {productSalesDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#162032', 
                      borderColor: 'rgba(255,255,255,0.08)',
                      borderRadius: '12px', 
                      color: '#fff',
                      fontSize: '12px'
                    }}
                    formatter={(value) => [`${value} units`, 'Sold']}
                  />
                  <Legend layout="horizontal" verticalAlign="bottom" wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center text-text-muted">
                <Package className="w-8 h-8 mb-2 opacity-50" />
                <span className="text-xs">No distribution records</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions & Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="glass-card rounded-2xl p-6 lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Recent Sales Ledger</h3>
            <p className="text-xs text-text-muted mt-1">Last 5 transaction events recorded</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase font-bold tracking-widest text-text-muted">
                  <th className="pb-3">Client</th>
                  <th className="pb-3">Item Purchased</th>
                  <th className="pb-3">Total Amount</th>
                  <th className="pb-3 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {recentSales && recentSales.length > 0 ? (
                  recentSales.map((item) => (
                    <tr key={item._id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="py-3 font-semibold text-white">{item.customerName}</td>
                      <td className="py-3 text-text-secondary">{item.quantity}x {item.productName}</td>
                      <td className="py-3 font-mono text-emerald-400">{formatCurrency(item.totalAmount)}</td>
                      <td className="py-3 text-right font-mono">
                        {item.remainingBalance > 0 ? (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold">
                            {formatCurrency(item.remainingBalance)}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                            Paid
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-text-muted text-xs">
                      No sales recorded in the active ledger
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Watchlist */}
        <div className="glass-card rounded-2xl p-6 flex flex-col space-y-4">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Stock Reorder Alerts</h3>
            <p className="text-xs text-text-muted mt-1">Catalog items falling below critical limits</p>
          </div>
          
          <div className="flex-1 overflow-y-auto max-h-[220px] space-y-3 pr-1">
            {stats?.lowStockAlerts > 0 ? (
              <InventoryWatchlist />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-text-muted py-8">
                <ShoppingBag className="w-8 h-8 mb-2 text-emerald-400 opacity-80" />
                <span className="text-xs font-semibold text-emerald-400">All levels optimal</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Subcomponent to pull low stock products from context
function InventoryWatchlist() {
  const { products } = useApp();
  const lowStockProducts = products.filter(p => p.quantity < p.minStockLevel);

  if (lowStockProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-text-muted">
        <span className="text-xs">No low stock items</span>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {lowStockProducts.map((p) => (
        <div key={p._id} className="flex justify-between items-center p-3 bg-white/[0.02] border border-white/5 rounded-xl">
          <div className="overflow-hidden mr-2">
            <h4 className="text-xs font-bold text-white truncate">{p.name}</h4>
            <span className="text-[10px] text-text-muted font-semibold uppercase">{p.brand} • SKU: {p.sku}</span>
          </div>
          <div className="text-right flex-shrink-0">
            <span className={`px-2 py-0.5 rounded-md font-extrabold text-[10px] ${
              p.quantity === 0 
                ? 'bg-red-500/20 border border-red-500/40 text-red-400' 
                : 'bg-amber-500/20 border border-amber-500/40 text-amber-400'
            }`}>
              {p.quantity} left
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
