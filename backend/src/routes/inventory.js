import express from 'express';
import Product from '../models/Product.js';
import InventoryLog from '../models/InventoryLog.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply auth protection to all inventory routes
router.use(protect);

// @desc    Get all inventory products with filters
// @route   GET /api/inventory
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let products = await Product.find({});

    // Manual filtering to be database independent (MySQL/JSON DB)
    if (category) {
      products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const searchLower = search.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        p.brand.toLowerCase().includes(searchLower) ||
        p.sku.toLowerCase().includes(searchLower) ||
        (p.supplier && p.supplier.toLowerCase().includes(searchLower))
      );
    }

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Create new product
// @route   POST /api/inventory
// @access  Private
router.post('/', async (req, res) => {
  const { name, sku, category, brand, description, price, cost, quantity, minStockLevel, supplier, imageUrl } = req.body;

  if (!name || !sku || !category || !brand || price === undefined || quantity === undefined) {
    return res.status(400).json({ error: 'Please provide name, sku, category, brand, price and quantity' });
  }

  try {
    const existing = await Product.findOne({ sku });
    if (existing) {
      return res.status(400).json({ error: 'A product with this SKU already exists' });
    }

    const product = await Product.create({
      name,
      sku,
      category,
      brand,
      description,
      price: Number(price),
      cost: Number(cost || 0),
      quantity: Number(quantity),
      minStockLevel: Number(minStockLevel || 5),
      supplier: supplier || 'General Supplier',
      imageUrl
    });

    // Log the initial stock entry
    await InventoryLog.create({
      productId: product._id,
      productSku: product.sku,
      productName: product.name,
      quantity: Number(quantity),
      type: 'restock',
      reason: 'Initial product stock creation'
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Update product details or manual stock edit
// @route   PUT /api/inventory/:id
// @access  Private
router.put('/:id', async (req, res) => {
  const { name, sku, category, brand, description, price, cost, quantity, minStockLevel, supplier, imageUrl } = req.body;

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const oldQuantity = product.quantity;
    const newQuantity = quantity !== undefined ? Number(quantity) : oldQuantity;

    const updated = await Product.findByIdAndUpdate(req.params.id, {
      $set: {
        name,
        sku,
        category,
        brand,
        description,
        price: price !== undefined ? Number(price) : product.price,
        cost: cost !== undefined ? Number(cost) : product.cost,
        quantity: newQuantity,
        minStockLevel: minStockLevel !== undefined ? Number(minStockLevel) : product.minStockLevel,
        supplier,
        imageUrl
      }
    });

    // If quantity changed, log the edit audit
    if (oldQuantity !== newQuantity) {
      await InventoryLog.create({
        productId: product._id,
        productSku: sku || product.sku,
        productName: name || product.name,
        quantity: newQuantity - oldQuantity,
        type: 'edit',
        reason: `Manual stock level adjustment (from ${oldQuantity} to ${newQuantity})`
      });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Delete product
// @route   DELETE /api/inventory/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await Product.deleteOne({ _id: req.params.id });

    // Log the deletion log
    await InventoryLog.create({
      productId: req.params.id,
      productSku: product.sku,
      productName: product.name,
      quantity: -product.quantity,
      type: 'shrinkage',
      reason: `Product deleted from catalog`
    });

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Get all inventory audit logs
// @route   GET /api/inventory/logs
// @access  Private
router.get('/logs', async (req, res) => {
  try {
    const logs = await InventoryLog.find({}, { date: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
