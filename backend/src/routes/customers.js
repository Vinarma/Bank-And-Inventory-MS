import express from 'express';
import Customer from '../models/Customer.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply auth protection to all customer routes
router.use(protect);

// @desc    Get all customers or search
// @route   GET /api/customers
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      // Direct field checking since Sequelize adapter translates where query
      // For fallback JSON DB, find will process this simple filter
      query = {
        name: search // In front-end or backend, we can filter list or query
      };
    }

    let customers = await Customer.find({});
    
    // Perform manual filters if search query is provided
    if (search) {
      const searchLower = search.toLowerCase();
      customers = customers.filter(c => 
        c.name.toLowerCase().includes(searchLower) ||
        c.email.toLowerCase().includes(searchLower) ||
        c.phone.toLowerCase().includes(searchLower) ||
        (c.address && c.address.toLowerCase().includes(searchLower))
      );
    }

    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Create a new customer
// @route   POST /api/customers
// @access  Private
router.post('/', async (req, res) => {
  const { name, phone, email, address } = req.body;

  if (!name || !phone || !email) {
    return res.status(400).json({ error: 'Please provide Name, Phone, and Email' });
  }

  try {
    const newCustomer = await Customer.create({ name, phone, email, address });
    res.status(201).json(newCustomer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Update customer details
// @route   PUT /api/customers/:id
// @access  Private
router.put('/:id', async (req, res) => {
  const { name, phone, email, address } = req.body;

  try {
    const updatedCustomer = await Customer.findByIdAndUpdate(req.params.id, {
      $set: { name, phone, email, address }
    });

    if (!updatedCustomer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(updatedCustomer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const result = await Customer.deleteOne({ _id: req.params.id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Get customer purchase history
// @route   GET /api/customers/:id/history
// @access  Private
router.get('/:id/history', async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const transactions = await Transaction.find({ customerId: req.params.id }, { date: -1 });
    res.json({
      customer,
      transactions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
