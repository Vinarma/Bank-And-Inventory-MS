import express from 'express';
import Transaction from '../models/Transaction.js';
import Product from '../models/Product.js';
import Customer from '../models/Customer.js';
import InventoryLog from '../models/InventoryLog.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find({}, { date: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Add a sale transaction
// @route   POST /api/transactions
// @access  Private
router.post('/', async (req, res) => {
  const { customerId, productId, quantity, amountPaid } = req.body;

  if (!customerId || !productId || !quantity || amountPaid === undefined) {
    return res.status(400).json({ error: 'Please provide customerId, productId, quantity, and amountPaid' });
  }

  const qty = Number(quantity);
  const paid = Number(amountPaid);

  if (qty <= 0) {
    return res.status(400).json({ error: 'Quantity must be greater than zero' });
  }

  try {
    // 1. Fetch Product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // 2. Check stock
    if (product.quantity < qty) {
      return res.status(400).json({ error: `Insufficient stock. Available: ${product.quantity}` });
    }

    // 3. Fetch Customer
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // 4. Calculate prices and balances
    const totalAmount = product.price * qty;
    const remainingBalance = Math.max(0, totalAmount - paid);

    // 5. Update stock quantity
    const newStock = product.quantity - qty;
    await Product.findByIdAndUpdate(productId, {
      $set: { quantity: newStock }
    });

    // 6. Create Transaction
    const transaction = await Transaction.create({
      customerId: customer._id,
      customerName: customer.name,
      productId: product._id,
      productName: product.name,
      quantity: qty,
      totalAmount,
      amountPaid: paid,
      remainingBalance,
      date: new Date()
    });

    // 7. Write Inventory Log
    await InventoryLog.create({
      productId: product._id,
      productSku: product.sku,
      productName: product.name,
      quantity: -qty,
      type: 'sale',
      reason: `Customer Sale: ${qty}x to ${customer.name} (Transaction: #${transaction._id.substring(0, 6)})`
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Update payment installment
// @route   PUT /api/transactions/:id/payment
// @access  Private
router.put('/:id/payment', async (req, res) => {
  const { amountPaid } = req.body;

  if (amountPaid === undefined || Number(amountPaid) <= 0) {
    return res.status(400).json({ error: 'Please provide a valid payment amount' });
  }

  const additionalPayment = Number(amountPaid);

  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const newAmountPaid = transaction.amountPaid + additionalPayment;
    const newRemainingBalance = Math.max(0, transaction.totalAmount - newAmountPaid);

    const updated = await Transaction.findByIdAndUpdate(req.params.id, {
      $set: {
        amountPaid: newAmountPaid,
        remainingBalance: newRemainingBalance
      }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
