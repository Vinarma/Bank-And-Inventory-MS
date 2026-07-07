import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

let useSequelize = false;
let sequelizeInstance = null;

export const connectDB = async () => {
  if (process.env.USE_LOCAL_DB === 'true') {
    console.log('⚠️ USE_LOCAL_DB is set to true. Bypassing MySQL, using local JSON database.');
    useSequelize = false;
    return false;
  }

  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const database = process.env.MYSQL_DATABASE || 'banking_inventory';
  const port = process.env.MYSQL_PORT || 3306;

  try {
    console.log(`🔌 Attempting to connect to MySQL at ${host}:${port}/${database}...`);

    // Create connection to verify database exists, if not try to create it
    // Using default credentials to connect to mysql server first (without database name) to verify/create database
    try {
      const tempSequelize = new Sequelize('', user, password, {
        host: host,
        port: port,
        dialect: 'mysql',
        logging: false
      });
      await tempSequelize.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);
      await tempSequelize.close();
      console.log(`✅ Verified/created MySQL database: ${database}`);
    } catch (dbCreateErr) {
      console.warn('⚠️ Could not verify/create database via root connection, trying direct connection. Error:', dbCreateErr.message);
    }

    sequelizeInstance = new Sequelize(database, user, password, {
      host: host,
      port: port,
      dialect: 'mysql',
      logging: false, // Turn off query logs in console
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    });

    await sequelizeInstance.authenticate();
    useSequelize = true;

    // Dynamically load models to pre-register them on the sequelize instance before syncing
    const models = [
      'User', 'Customer', 'Product', 'Transaction', 'Account', 'Order', 
      'Supplier', 'PurchaseOrder', 'InventoryLog', 'InventoryMovement', 
      'FraudAlert', 'ComplianceReport'
    ];
    for (const modelName of models) {
      try {
        const modelModule = await import(`../models/${modelName}.js`);
        if (modelModule.default && typeof modelModule.default.initSQLModel === 'function') {
          modelModule.default.initSQLModel();
        }
      } catch (err) {
        console.error(`⚠️ Error loading model ${modelName}:`, err.message);
      }
    }

    await sequelizeInstance.sync({ alter: true });
    console.log('🔌 Connected to MySQL successfully.');
    console.log('✅ Database synchronized.');
    useSequelize = true;
    return true;
  } catch (error) {
    console.warn('❌ Failed to connect to MySQL. Error:', error.message);
    console.log('⚠️ Falling back to local JSON database storage.');
    useSequelize = false;
    sequelizeInstance = null;
    return false;
  }
};

export const getSequelize = () => sequelizeInstance;
export const isMysqlConnected = () => useSequelize;
// Maintain compatibility with MongoDB checks if needed
export const isMongoConnected = () => false;
