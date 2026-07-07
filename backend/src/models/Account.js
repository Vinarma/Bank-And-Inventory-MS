import { DataTypes } from 'sequelize';
import { getSequelize } from '../config/db.js';
import { jsonDb } from '../config/jsonDb.js';
import { createUnifiedAdapter } from './adapter.js';

const getSequelizeModel = () => {
  const sequelize = getSequelize();
  return sequelize.define('Account', {
    _id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
    },
    accountNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
    name: { type: DataTypes.STRING, allowNull: false },
    type: { type: DataTypes.STRING, defaultValue: 'checking' }, // checking, savings, loan
    balance: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    currency: { type: DataTypes.STRING, defaultValue: 'USD' },
    
    // Loan attributes (nullable for standard accounts)
    loanPrincipal: { type: DataTypes.DOUBLE, allowNull: true },
    interestRate: { type: DataTypes.DOUBLE, allowNull: true },
    termMonths: { type: DataTypes.INTEGER, allowNull: true },
    monthlyPayment: { type: DataTypes.DOUBLE, allowNull: true },
    remainingBalance: { type: DataTypes.DOUBLE, allowNull: true },
    dueDate: { type: DataTypes.DATE, allowNull: true },

    // Compliance & KYC attributes
    ownerName: { type: DataTypes.STRING, defaultValue: 'Primary Account Holder' },
    ownerIdType: { type: DataTypes.STRING, allowNull: true },
    ownerIdNumber: { type: DataTypes.STRING, allowNull: true },
    kycStatus: { type: DataTypes.STRING, defaultValue: 'verified' }, // pending, verified, rejected
    riskScore: { type: DataTypes.INTEGER, defaultValue: 10 },
    isBlocked: { type: DataTypes.BOOLEAN, defaultValue: false },
    blockReason: { type: DataTypes.TEXT, allowNull: true }
  }, {
    timestamps: true
  });
};

const jsonCollection = jsonDb.collection('accounts');
const Account = createUnifiedAdapter('Account', getSequelizeModel, jsonCollection);
export default Account;
