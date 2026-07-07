import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import customerRoutes from './routes/customers.js';
import inventoryRoutes from './routes/inventory.js';
import transactionRoutes from './routes/transactions.js';
import dashboardRoutes from './routes/dashboard.js';
import { autoSeedDatabase } from './config/seeder.js';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend interactions
app.use(cors());
app.use(express.json());

// Base healthcheck API
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Register api modules
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Database initialization & server boot
const startServer = async () => {
  // Connect database (handles fallbacks automatically)
  await connectDB();

  // Populate mock data if tables are empty
  await autoSeedDatabase();

  app.listen(PORT, () => {
    console.log(`🚀 ElectroBank Backend running on http://localhost:${PORT}`);
  });
};

startServer().catch(err => {
  console.error('Fatal error starting application server:', err);
});
