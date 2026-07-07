import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Customer from '../models/Customer.js';
import Product from '../models/Product.js';
import Transaction from '../models/Transaction.js';
import InventoryLog from '../models/InventoryLog.js';
import { isMysqlConnected, getSequelize } from './db.js';

export const autoSeedDatabase = async () => {
  try {
    // If using MySQL, ensure tables are synced before checking counts
    if (isMysqlConnected()) {
      const sequelize = getSequelize();
      await sequelize.sync({ alter: false, force: false });
      console.log('📊 MySQL tables verified/synced.');
    }

    const userCount = await User.countDocuments({});
    const productCount = await Product.countDocuments({});

    if (userCount > 0 && productCount > 0) {
      console.log('📊 Database already contains data. Skipping auto-seeding.');
      return;
    }


    console.log('🌱 Database is empty. Running auto-seeder to build ElectroBank workspace...');

    // 1. Seed Admin User
    console.log('👤 Seeding admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@electrobank.com',
      password: hashedPassword,
      role: 'admin'
    });
    console.log(`✅ Admin user created: ${adminUser.email}`);

    // 2. Seed Customers
    console.log('👥 Seeding customers...');
    const cust1 = await Customer.create({
      name: 'John Doe',
      phone: '+1-555-0199',
      email: 'john.doe@gmail.com',
      address: '123 Cyberpunk Blvd, Neo-Tokyo'
    });

    const cust2 = await Customer.create({
      name: 'Sarah Connor',
      phone: '+1-555-0182',
      email: 's.connor@resistance.net',
      address: '742 Evergreen Terrace, Springfield'
    });

    const cust3 = await Customer.create({
      name: 'Tony Stark',
      phone: '+1-555-3000',
      email: 'tony@starkindustries.com',
      address: '10880 Malibu Point, Malibu, CA'
    });

    const cust4 = await Customer.create({
      name: 'Bruce Wayne',
      phone: '+1-555-1939',
      email: 'bruce@waynecorp.com',
      address: '1007 Mountain Drive, Gotham City'
    });

    const cust5 = await Customer.create({
      name: 'Clark Kent',
      phone: '+1-555-0144',
      email: 'clark.kent@dailyplanet.com',
      address: '344 Clinton St, Metropolis'
    });

    // 3. Seed Products
    console.log('📦 Seeding electronics products...');
    
    // Laptops
    const prod1 = await Product.create({
      name: 'MacBook Pro 16" M3 Max',
      sku: 'LP-MBP16',
      category: 'Laptops',
      brand: 'Apple',
      description: '16-inch Liquid Retina XDR display, 36GB Unified Memory, 1TB SSD.',
      price: 2499.00,
      cost: 1800.00,
      quantity: 15,
      minStockLevel: 5,
      supplier: 'Apple Store Distribution',
      imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&auto=format&fit=crop&q=60'
    });

    // Smartphones
    const prod2 = await Product.create({
      name: 'iPhone 15 Pro Max',
      sku: 'SP-IP15PM',
      category: 'Smartphones',
      brand: 'Apple',
      description: 'Titanium design, A17 Pro chip, 48MP main camera, 256GB.',
      price: 1199.00,
      cost: 850.00,
      quantity: 22,
      minStockLevel: 5,
      supplier: 'Apple Store Distribution',
      imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&auto=format&fit=crop&q=60'
    });

    // Headphones
    const prod3 = await Product.create({
      name: 'WH-1000XM5 Wireless Headphones',
      sku: 'HP-XM5',
      category: 'Headphones',
      brand: 'Sony',
      description: 'Industry leading active noise cancelling wireless over-ear headphones.',
      price: 398.00,
      cost: 240.00,
      quantity: 3, // Low stock alert trigger
      minStockLevel: 5,
      supplier: 'Sony Consumer Electronics',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=60'
    });

    // Smart Watches
    const prod4 = await Product.create({
      name: 'Galaxy Watch 6 Classic',
      sku: 'SW-GW6C',
      category: 'Smart Watches',
      brand: 'Samsung',
      description: '47mm smart watch with rotating bezel, sleep tracking, heart monitor.',
      price: 349.00,
      cost: 200.00,
      quantity: 12,
      minStockLevel: 4,
      supplier: 'Samsung Global Logistics',
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=60'
    });

    // Keyboards
    const prod5 = await Product.create({
      name: 'MX Keys Advanced Wireless',
      sku: 'KB-MXKEYS',
      category: 'Keyboards',
      brand: 'Logitech',
      description: 'Tactile responsive keys, backlighting, multi-device flow.',
      price: 119.00,
      cost: 70.00,
      quantity: 1, // Low stock
      minStockLevel: 5,
      supplier: 'Logitech Supply',
      imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&auto=format&fit=crop&q=60'
    });

    // Mouse
    const prod6 = await Product.create({
      name: 'MX Master 3S Wireless Mouse',
      sku: 'MS-MXM3S',
      category: 'Mouse',
      brand: 'Logitech',
      description: 'Ergonomic mouse with 8K DPI tracking and MagSpeed scrolling.',
      price: 99.00,
      cost: 55.00,
      quantity: 0, // Out of stock
      minStockLevel: 5,
      supplier: 'Logitech Supply',
      imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=400&auto=format&fit=crop&q=60'
    });

    // Monitors
    const prod7 = await Product.create({
      name: 'UltraSharp 27" 4K USB-C Monitor',
      sku: 'MN-DELL27',
      category: 'Monitors',
      brand: 'Dell',
      description: 'U2723QE 4K IPS Black technology with rich color contrast.',
      price: 549.00,
      cost: 380.00,
      quantity: 8,
      minStockLevel: 3,
      supplier: 'Dell Enterprise Logistics',
      imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&auto=format&fit=crop&q=60'
    });

    // Speakers
    const prod8 = await Product.create({
      name: 'SoundLink Flex Bluetooth Speaker',
      sku: 'SPK-BOSEF',
      category: 'Speakers',
      brand: 'Bose',
      description: 'Waterproof outdoor speaker with PositionIQ tech, clear bass.',
      price: 149.00,
      cost: 95.00,
      quantity: 10,
      minStockLevel: 4,
      supplier: 'Bose Corporation',
      imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&auto=format&fit=crop&q=60'
    });

    console.log('✅ Electronics products seeded.');

    // 4. Seed initial inventory logs
    console.log('📝 Seeding stock inventory logs...');
    const allProducts = [prod1, prod2, prod3, prod4, prod5, prod6, prod7, prod8];
    for (const p of allProducts) {
      await InventoryLog.create({
        productId: p._id,
        productSku: p.sku,
        productName: p.name,
        quantity: p.quantity === 0 ? 5 : p.quantity,
        type: 'restock',
        reason: 'Initial catalog stock ingestion',
        date: new Date(new Date().setDate(new Date().getDate() - 150))
      });

      if (p.quantity === 0) {
        await InventoryLog.create({
          productId: p._id,
          productSku: p.sku,
          productName: p.name,
          quantity: -5,
          type: 'shrinkage',
          reason: 'Manual catalog correction (depleted stock)',
          date: new Date(new Date().setDate(new Date().getDate() - 10))
        });
      }
    }

    // 5. Seed historical transactions for graphs
    console.log('📈 Seeding sales transaction history...');
    const now = new Date();
    const mockSales = [
      // Month -5
      {
        customer: cust1,
        product: prod2, // iPhone 15 ($1199)
        qty: 1,
        paid: 1199.00,
        daysAgo: 140
      },
      {
        customer: cust2,
        product: prod4, // Galaxy Watch ($349)
        qty: 2,
        paid: 500.00, // Partial payment
        daysAgo: 135
      },
      // Month -4
      {
        customer: cust3,
        product: prod1, // MacBook Pro ($2499)
        qty: 1,
        paid: 2499.00,
        daysAgo: 110
      },
      {
        customer: cust4,
        product: prod7, // Dell Monitor ($549)
        qty: 2,
        paid: 1098.00,
        daysAgo: 105
      },
      // Month -3
      {
        customer: cust5,
        product: prod8, // Bose Speaker ($149)
        qty: 4,
        paid: 300.00, // Partial
        daysAgo: 78
      },
      {
        customer: cust1,
        product: prod3, // Sony HP ($398)
        qty: 2,
        paid: 796.00,
        daysAgo: 72
      },
      // Month -2
      {
        customer: cust3,
        product: prod1, // MacBook Pro ($2499)
        qty: 2,
        paid: 4998.00,
        daysAgo: 45
      },
      {
        customer: cust2,
        product: prod5, // MX Keys ($119)
        qty: 3,
        paid: 300.00, // Partial
        daysAgo: 40
      },
      // Month -1
      {
        customer: cust4,
        product: prod2, // iPhone 15 ($1199)
        qty: 3,
        paid: 3597.00,
        daysAgo: 15
      },
      {
        customer: cust5,
        product: prod6, // MX Mouse ($99)
        qty: 2,
        paid: 198.00,
        daysAgo: 12
      },
      // Current Month
      {
        customer: cust1,
        product: prod3, // Sony HP ($398)
        qty: 1,
        paid: 200.00, // Partial
        daysAgo: 4
      },
      {
        customer: cust3,
        product: prod8, // Bose Speaker ($149)
        qty: 2,
        paid: 298.00,
        daysAgo: 2
      }
    ];

    for (const sale of mockSales) {
      const totalAmount = sale.product.price * sale.qty;
      const remainingBalance = Math.max(0, totalAmount - sale.paid);
      const date = new Date(now.getTime() - sale.daysAgo * 24 * 60 * 60 * 1000);

      const transaction = await Transaction.create({
        customerId: sale.customer._id,
        customerName: sale.customer.name,
        productId: sale.product._id,
        productName: sale.product.name,
        quantity: sale.qty,
        totalAmount,
        amountPaid: sale.paid,
        remainingBalance,
        date
      });

      // Write matching sale log
      await InventoryLog.create({
        productId: sale.product._id,
        productSku: sale.product.sku,
        productName: sale.product.name,
        quantity: -sale.qty,
        type: 'sale',
        reason: `Customer Sale: ${sale.qty}x to ${sale.customer.name} (Transaction: #${String(transaction._id).substring(0, 6)})`,
        date
      });
    }

    console.log('🌱 Data seeding complete. ElectroBank database ready.');
  } catch (error) {
    console.error('❌ Data seeder failed:', error);
  }
};

export const resetAndSeedDatabase = async () => {
  try {
    console.log('🔄 Initiating full database wipe and re-seed...');
    
    if (isMysqlConnected()) {
      const sequelize = getSequelize();
      // Drop all tables using force sync
      await sequelize.sync({ force: true });
      console.log('🧹 MySQL database tables dropped and synced successfully.');
    } else {
      const dataDir = path.join(process.cwd(), 'data');
      const collections = [
        'users',
        'customers',
        'products',
        'transactions',
        'inventory_logs'
      ];
      for (const col of collections) {
        const filePath = path.join(dataDir, `${col}.json`);
        fs.writeFileSync(filePath, JSON.stringify([], null, 2));
      }
      console.log('🧹 Local JSON database files cleared.');
    }

    // Now seed the database
    await autoSeedDatabase();
    console.log('✅ Database reset and re-seeded successfully.');
    return true;
  } catch (error) {
    console.error('❌ Database reset failed:', error);
    throw error;
  }
};

// Command line executor support
if (process.argv[1] && process.argv[1].endsWith('seeder.js')) {
  (async () => {
    const { connectDB } = await import('./db.js');
    await connectDB();
    await autoSeedDatabase();
    process.exit(0);
  })();
}
