import { DataTypes } from 'sequelize';
import { getSequelize } from '../config/db.js';
import { jsonDb } from '../config/jsonDb.js';
import { createUnifiedAdapter } from './adapter.js';

const getSequelizeModel = () => {
  const sequelize = getSequelize();
  return sequelize.define('FraudAlert', {
    _id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
    },
    accountId: { type: DataTypes.STRING, allowNull: false },
    accountName: { type: DataTypes.STRING, allowNull: true },
    transactionId: { type: DataTypes.STRING, allowNull: true },
    severity: { type: DataTypes.STRING, defaultValue: 'medium' }, // low, medium, high
    reason: { type: DataTypes.TEXT, allowNull: false },
    amount: { type: DataTypes.DOUBLE, defaultValue: 0 },
    status: { type: DataTypes.STRING, defaultValue: 'active' }, // active, resolved, blocked
    date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    timestamps: true
  });
};

const jsonCollection = jsonDb.collection('fraud_alerts');
const FraudAlert = createUnifiedAdapter('FraudAlert', getSequelizeModel, jsonCollection);
export default FraudAlert;
