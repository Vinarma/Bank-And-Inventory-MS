import { DataTypes } from 'sequelize';
import { getSequelize } from '../config/db.js';
import { jsonDb } from '../config/jsonDb.js';
import { createUnifiedAdapter } from './adapter.js';

const getSequelizeModel = () => {
  const sequelize = getSequelize();
  return sequelize.define('Supplier', {
    _id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
    },
    name: { type: DataTypes.STRING, allowNull: false },
    contactPerson: { type: DataTypes.STRING, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: true },
    phone: { type: DataTypes.STRING, allowNull: true },
    leadTimeDays: { type: DataTypes.INTEGER, defaultValue: 5 },
    address: { type: DataTypes.TEXT, allowNull: true }
  }, {
    timestamps: true
  });
};

const jsonCollection = jsonDb.collection('suppliers');
const Supplier = createUnifiedAdapter('Supplier', getSequelizeModel, jsonCollection);
export default Supplier;
