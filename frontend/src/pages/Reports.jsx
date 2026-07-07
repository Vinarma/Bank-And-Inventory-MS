import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart3, 
  Download, 
  FileText, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Package, 
  ShoppingCart,
  Boxes
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Reports() {
  const { transactions, products, charts } = useApp();
  const [activeTab, setActiveTab] = useState('sales'); // 'sales', 'revenue', 'inventory'

  // Format currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#f43f5e'];

  // 1. Generate Sales Report Data
  const getSalesReportData = () => {
    const productSalesMap = {};
    
    transactions.forEach(t => {
      if (!productSalesMap[t.productId]) {
        productSalesMap[t.productId] = {
          sku: t.productId.substring(0, 6),
          name: t.productName,
          quantity: 0,
          totalRevenue: 0
        };
      }
      productSalesMap[t.productId].quantity += t.quantity;
      productSalesMap[t.productId].totalRevenue += t.totalAmount;
    });

    return Object.values(productSalesMap).sort((a, b) => b.quantity - a.quantity);
  };

  // 2. Generate Revenue Report Data
  const getRevenueReportData = () => {
    let totalInvoiced = 0;
    let totalCollected = 0;
    let totalOutstanding = 0;

    transactions.forEach(t => {
      totalInvoiced += t.totalAmount;
      totalCollected += t.amountPaid;
      totalOutstanding += t.remainingBalance;
    });

    return {
      totalInvoiced,
      totalCollected,
      totalOutstanding,
      paymentRatio: totalInvoiced > 0 ? (totalCollected / totalInvoiced) * 100 : 0
    };
  };

  // 3. Generate Inventory Report Data
  const getInventoryReportData = () => {
    const categoryMap = {};
    let totalQty = 0;
    let totalValuation = 0;

    products.forEach(p => {
      if (!categoryMap[p.category]) {
        categoryMap[p.category] = {
          category: p.category,
          itemsCount: 0,
          totalStock: 0,
          totalCostValuation: 0,
          totalRetailValuation: 0
        };
      }
      categoryMap[p.category].itemsCount += 1;
      categoryMap[p.category].totalStock += p.quantity;
      categoryMap[p.category].totalCostValuation += p.cost * p.quantity;
      categoryMap[p.category].totalRetailValuation += p.price * p.quantity;

      totalQty += p.quantity;
      totalValuation += p.cost * p.quantity;
    });

    return {
      categories: Object.values(categoryMap),
      totalQty,
      totalValuation
    };
  };

  const salesReport = getSalesReportData();
  const revenueReport = getRevenueReportData();
  const inventoryReport = getInventoryReportData();

  // Print report trigger
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in print:p-0 print:space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center max-sm:flex-col max-sm:items-start max-sm:gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Analytics & <span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue to-neonPurple">Reports</span>
          </h1>
          <p className="text-sm text-text-muted mt-1">Audit billing flow, stock values, and category trends</p>
        </div>
        <button 
          onClick={handlePrint}
          className="btn-secondary"
        >
          <Download size={16} /> Print/PDF Export
        </button>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-white/5 gap-6 print:hidden">
        <button
          onClick={() => setActiveTab('sales')}
          className={`pb-3 text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'sales'
              ? 'border-neonBlue text-white text-glow-blue'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Sales Report
        </button>
        <button
          onClick={() => setActiveTab('revenue')}
          className={`pb-3 text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'revenue'
              ? 'border-neonPurple text-white text-glow-purple'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Revenue Report
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`pb-3 text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'inventory'
              ? 'border-neonCyan text-white'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Inventory Asset Report
        </button>
      </div>

      {/* RENDER ACTIVE REPORT CONTAINER */}
      
      {/* SALES REPORT TAB */}
      {activeTab === 'sales' && (
        <div className="space-y-6 animate-fade-in">
          {/* Sales chart summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:grid-cols-1">
            <div className="glass-card rounded-2xl p-6 lg:col-span-2 space-y-4">
              <h3 className="text-base font-bold text-white tracking-tight">Best Selling Hardware Items</h3>
              <div className="w-full h-80">
                {salesReport.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesReport.slice(0, 5)} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#162032', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar name="Units Sold" dataKey="quantity" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-text-muted text-xs">No sales logged</div>
                )}
              </div>
            </div>

            {/* Sales Stats Box */}
            <div className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] text-text-muted font-extrabold uppercase tracking-widest">Aggregate Units Sold</span>
                <h2 className="text-3xl font-extrabold text-white">
                  {transactions.reduce((sum, t) => sum + t.quantity, 0)} units
                </h2>
                <p className="text-xs text-text-secondary">Across {transactions.length} invoice billing checkouts</p>
              </div>

              <div className="border-t border-white/5 pt-6 space-y-4 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary flex items-center gap-1.5"><ShoppingCart size={14} /> Total Unique Skus:</span>
                  <span className="font-extrabold text-white">{salesReport.length} items</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary flex items-center gap-1.5"><Boxes size={14} /> Average Cart Size:</span>
                  <span className="font-extrabold text-white">
                    {(transactions.reduce((sum, t) => sum + t.quantity, 0) / (transactions.length || 1)).toFixed(1)} units
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sales Listing Table */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white tracking-tight">Sales Breakdown Catalog</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] uppercase font-bold tracking-widest text-text-muted">
                    <th className="pb-3">SKU</th>
                    <th className="pb-3">Product Name</th>
                    <th className="pb-3">Units Sold</th>
                    <th className="pb-3 text-right">Gross Retail Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm text-text-secondary">
                  {salesReport.length > 0 ? (
                    salesReport.map((item, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.01]">
                        <td className="py-3 font-mono text-xs text-text-muted">#{item.sku}</td>
                        <td className="py-3 font-bold text-white">{item.name}</td>
                        <td className="py-3 font-mono">{item.quantity} units</td>
                        <td className="py-3 text-right font-mono font-bold text-emerald-400">{formatCurrency(item.totalRevenue)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="py-6 text-center text-text-muted">
                        No transactions registered
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REVENUE REPORT TAB */}
      {activeTab === 'revenue' && (
        <div className="space-y-6 animate-fade-in">
          {/* Revenue Summaries Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 print:grid-cols-4">
            <div className="glass-card rounded-2xl p-5 space-y-1">
              <span className="text-[9px] text-text-muted font-extrabold uppercase tracking-widest">Invoiced Gross Sales</span>
              <h3 className="text-2xl font-extrabold text-white">{formatCurrency(revenueReport.totalInvoiced)}</h3>
            </div>
            <div className="glass-card rounded-2xl p-5 space-y-1">
              <span className="text-[9px] text-text-muted font-extrabold uppercase tracking-widest">Cash Received</span>
              <h3 className="text-2xl font-extrabold text-emerald-400">{formatCurrency(revenueReport.totalCollected)}</h3>
            </div>
            <div className="glass-card rounded-2xl p-5 space-y-1">
              <span className="text-[9px] text-text-muted font-extrabold uppercase tracking-widest">Outstanding Credit</span>
              <h3 className="text-2xl font-extrabold text-amber-400">{formatCurrency(revenueReport.totalOutstanding)}</h3>
            </div>
            <div className="glass-card rounded-2xl p-5 space-y-1">
              <span className="text-[9px] text-text-muted font-extrabold uppercase tracking-widest">Payments Collection Ratio</span>
              <h3 className="text-2xl font-extrabold text-neonBlue">{revenueReport.paymentRatio.toFixed(1)}%</h3>
            </div>
          </div>

          {/* Revenue Chart */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white tracking-tight">Revenue Stream Trend</h3>
            <div className="w-full h-80">
              {charts?.monthlyRevenue && charts.monthlyRevenue.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={charts.monthlyRevenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#162032', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px' }}
                      formatter={(value) => [`$${value.toLocaleString()}`, null]}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Area name="Sales Revenue" type="monotone" dataKey="revenue" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-text-muted text-xs">No ledger datasets</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INVENTORY ASSET REPORT TAB */}
      {activeTab === 'inventory' && (
        <div className="space-y-6 animate-fade-in">
          {/* Summary stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2">
            <div className="glass-card rounded-2xl p-6 flex justify-between items-center">
              <div className="space-y-1">
                <span className="text-[10px] text-text-muted font-extrabold uppercase tracking-widest">Aggregate Stock Level</span>
                <h2 className="text-3xl font-extrabold text-white">{inventoryReport.totalQty} units</h2>
              </div>
              <div className="w-12 h-12 rounded-xl bg-neonCyan/10 border border-neonCyan/20 flex items-center justify-center">
                <Boxes size={24} className="text-neonCyan" />
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 flex justify-between items-center">
              <div className="space-y-1">
                <span className="text-[10px] text-text-muted font-extrabold uppercase tracking-widest">Total Asset Valuation (Cost)</span>
                <h2 className="text-3xl font-extrabold text-white">{formatCurrency(inventoryReport.totalValuation)}</h2>
              </div>
              <div className="w-12 h-12 rounded-xl bg-neonBlue/10 border border-neonBlue/20 flex items-center justify-center">
                <DollarSign size={24} className="text-neonBlue" />
              </div>
            </div>
          </div>

          {/* Category distribution tables */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white tracking-tight">Category-wise Asset Valuations</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] uppercase font-bold tracking-widest text-text-muted">
                    <th className="pb-3">Category Name</th>
                    <th className="pb-3">Products Count</th>
                    <th className="pb-3">Total In-Stock Units</th>
                    <th className="pb-3">Asset Value (At Cost)</th>
                    <th className="pb-3 text-right">Potential Asset Value (At Retail)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm text-text-secondary">
                  {inventoryReport.categories.length > 0 ? (
                    inventoryReport.categories.map((item, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.01]">
                        <td className="py-3 font-bold text-white">{item.category}</td>
                        <td className="py-3 font-mono">{item.itemsCount} models</td>
                        <td className="py-3 font-mono">{item.totalStock} units</td>
                        <td className="py-3 font-mono">{formatCurrency(item.totalCostValuation)}</td>
                        <td className="py-3 text-right font-mono font-bold text-emerald-400">
                          {formatCurrency(item.totalRetailValuation)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-6 text-center text-text-muted">
                        No category data available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
