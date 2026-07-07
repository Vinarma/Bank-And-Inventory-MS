import { DataTypes } from 'sequelize';
import { getSequelize } from '../config/db.js';
import { jsonDb } from '../config/jsonDb.js';
import { createUnifiedAdapter } from './adapter.js';

const getSequelizeModel = () => {
  const sequelize = getSequelize();
  return sequelize.define('Product', {
    _id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
    },
    name: { type: DataTypes.STRING, allowNull: false },
    sku: { type: DataTypes.STRING, allowNull: false, unique: true },
    category: { type: DataTypes.STRING, allowNull: false },
    brand: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Generic' },
    description: { type: DataTypes.TEXT, allowNull: true },
    price: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    cost: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    minStockLevel: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
    supplier: { type: DataTypes.STRING, defaultValue: 'General Supplier' },
    imageUrl: { type: DataTypes.STRING, allowNull: true }
  }, {
    timestamps: true
  });
};

const jsonCollection = jsonDb.collection('products');
const Product = createUnifiedAdapter('Product', getSequelizeModel, jsonCollection);
export default Product;
