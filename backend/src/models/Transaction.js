import { DataTypes } from 'sequelize';
import { getSequelize } from '../config/db.js';
import { jsonDb } from '../config/jsonDb.js';
import { createUnifiedAdapter } from './adapter.js';

const getSequelizeModel = () => {
  const sequelize = getSequelize();
  return sequelize.define('Transaction', {
    _id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
    },
    customerId: { type: DataTypes.STRING, allowNull: false },
    customerName: { type: DataTypes.STRING, allowNull: false },
    productId: { type: DataTypes.STRING, allowNull: false },
    productName: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    totalAmount: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    amountPaid: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    remainingBalance: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    timestamps: true
  });
};

const jsonCollection = jsonDb.collection('transactions');
const Transaction = createUnifiedAdapter('Transaction', getSequelizeModel, jsonCollection);
export default Transaction;
