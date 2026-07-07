import express from 'express';
import Customer from '../models/Customer.js';
import Product from '../models/Product.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// @desc    Get dashboard metrics summary
// @route   GET /api/dashboard/stats
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const customerCount = await Customer.countDocuments({});
    const productCount = await Product.countDocuments({});
    const transactionCount = await Transaction.countDocuments({});

    // Fetch all products to calculate low stock and total inventory value
    const products = await Product.find({});
    const lowStockAlerts = products.filter(p => p.quantity < p.minStockLevel).length;

    // Fetch all transactions to calculate revenue and get recent transactions
    const transactions = await Transaction.find({});
    const totalRevenue = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const totalPaid = transactions.reduce((sum, t) => sum + t.amountPaid, 0);
    const totalBalance = transactions.reduce((sum, t) => sum + t.remainingBalance, 0);

    // Get recent 5 transactions
    const recentSales = transactions
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    res.json({
      totalCustomers: customerCount,
      totalProducts: productCount,
      totalTransactions: transactionCount,
      totalRevenue,
      totalPaid,
      totalBalance,
      lowStockAlerts,
      recentSales
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Get chart datasets for Recharts visualization
// @route   GET /api/dashboard/charts
// @access  Private
router.get('/charts', async (req, res) => {
  try {
    const transactions = await Transaction.find({});
    const products = await Product.find({});

    // 1. Monthly Revenue Chart (last 6 months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyDataMap = {};

    // Initialize last 6 months with 0
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`;
      monthlyDataMap[key] = { month: key, revenue: 0, payments: 0 };
    }

    transactions.forEach(t => {
      const d = new Date(t.date);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`;
      if (monthlyDataMap[key]) {
        monthlyDataMap[key].revenue += t.totalAmount;
        monthlyDataMap[key].payments += t.amountPaid;
      }
    });

    const monthlyRevenue = Object.values(monthlyDataMap);

    // 2. Product Sales Distribution (by category)
    const categorySales = {};
    // Seed initial electronic categories
    const categories = ['Laptops', 'Smartphones', 'Headphones', 'Smart Watches', 'Keyboards', 'Mouse', 'Monitors', 'Speakers'];
    categories.forEach(c => {
      categorySales[c] = 0;
    });

    // We can map transaction productId to categories
    for (const t of transactions) {
      const prod = products.find(p => p._id === t.productId);
      const cat = prod ? prod.category : 'Other';
      if (categorySales[cat] !== undefined) {
        categorySales[cat] += t.quantity;
      } else {
        categorySales[cat] = (categorySales[cat] || 0) + t.quantity;
      }
    }

    const productSalesDistribution = Object.keys(categorySales).map(name => ({
      name,
      value: categorySales[name]
    })).filter(item => item.value > 0 || categories.includes(item.name));

    // 3. Inventory Status Chart
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;

    products.forEach(p => {
      if (p.quantity === 0) {
        outOfStock++;
      } else if (p.quantity < p.minStockLevel) {
        lowStock++;
      } else {
        inStock++;
      }
    });

    const inventoryStatus = [
      { name: 'In Stock', value: inStock, color: '#10b981' },
      { name: 'Low Stock', value: lowStock, color: '#f59e0b' },
      { name: 'Out Of Stock', value: outOfStock, color: '#ef4444' }
    ];

    res.json({
      monthlyRevenue,
      productSalesDistribution,
      inventoryStatus
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
