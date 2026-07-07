import { DataTypes } from 'sequelize';
import { getSequelize } from '../config/db.js';
import { jsonDb } from '../config/jsonDb.js';
import { createUnifiedAdapter } from './adapter.js';

const getSequelizeModel = () => {
  const sequelize = getSequelize();
  return sequelize.define('PurchaseOrder', {
    _id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
    },
    poNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
    supplierId: { type: DataTypes.STRING, allowNull: false },
    supplierName: { type: DataTypes.STRING, allowNull: false },
    items: { type: DataTypes.TEXT, allowNull: false }, // Serialized JSON array of items: [{ productId, name, quantity, cost }]
    totalAmount: { type: DataTypes.DOUBLE, allowNull: false },
    status: { type: DataTypes.STRING, defaultValue: 'draft' }, // draft, pending, received, cancelled
    fundingAccountId: { type: DataTypes.STRING, allowNull: false },
    expectedDeliveryDate: { type: DataTypes.DATE, allowNull: true },
    date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    timestamps: true
  });
};

const jsonCollection = jsonDb.collection('purchase_orders');
const PurchaseOrder = createUnifiedAdapter('PurchaseOrder', getSequelizeModel, jsonCollection);
export default PurchaseOrder;
