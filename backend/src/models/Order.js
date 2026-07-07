import { DataTypes } from 'sequelize';
import { getSequelize } from '../config/db.js';
import { jsonDb } from '../config/jsonDb.js';
import { createUnifiedAdapter } from './adapter.js';

const getSequelizeModel = () => {
  const sequelize = getSequelize();
  return sequelize.define('Order', {
    _id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
    },
    type: { type: DataTypes.STRING, allowNull: false }, // sale, purchase
    accountId: { type: DataTypes.STRING, allowNull: false },
    accountName: { type: DataTypes.STRING, allowNull: true },
    items: { type: DataTypes.TEXT, allowNull: false }, // Serialized JSON array of items
    totalAmount: { type: DataTypes.DOUBLE, allowNull: false },
    status: { type: DataTypes.STRING, defaultValue: 'completed' }, // completed, pending, cancelled
    date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    timestamps: true
  });
};

const jsonCollection = jsonDb.collection('orders');
const Order = createUnifiedAdapter('Order', getSequelizeModel, jsonCollection);
export default Order;
