import { DataTypes } from 'sequelize';
import { getSequelize } from '../config/db.js';
import { jsonDb } from '../config/jsonDb.js';
import { createUnifiedAdapter } from './adapter.js';

const getSequelizeModel = () => {
  const sequelize = getSequelize();
  return sequelize.define('InventoryLog', {
    _id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
    },
    productId: { type: DataTypes.STRING, allowNull: false },
    productSku: { type: DataTypes.STRING, allowNull: true },
    productName: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false }, // sale, restock, shrinkage, edit
    reason: { type: DataTypes.TEXT, allowNull: true },
    date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    timestamps: true
  });
};

const jsonCollection = jsonDb.collection('inventory_logs');
const InventoryLog = createUnifiedAdapter('InventoryLog', getSequelizeModel, jsonCollection);
export default InventoryLog;
