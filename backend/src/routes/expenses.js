const express = require('express');
const Expense = require('../models/Expense');
const { protect } = require('../middleware/auth');
const { validateExpense } = require('../middleware/validate');

const router = express.Router();

// All expense routes are protected
router.use(protect);

// ─── POST /api/expenses — Add expense with risk evaluation ───────────────────
router.post('/', validateExpense, async (req, res) => {
  try {
    const { title, amount, category, date, note, monthlyBudget } = req.body;

    // Count how many times this category was spent this month (for risk freq score)
    const startOfMonth = new Date(date);
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const endOfMonth = new Date(startOfMonth);
    endOfMonth.setMonth(endOfMonth.getMonth() + 1);

    const frequencyCount = await Expense.countDocuments({
      userId: req.user._id,
      category,
      date: { $gte: startOfMonth, $lt: endOfMonth },
    });

    // Core FinTech Logic: Risk Evaluation
    const riskData = Expense.evaluateRisk(amount, category, monthlyBudget, frequencyCount);

    const expense = await Expense.create({
      userId: req.user._id,
      title,
      amount,
      category,
      date,
      note,
      monthlyBudget,
      ...riskData,
    });

    res.status(201).json({ success: true, data: expense });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/expenses — List expenses with optional filtering ───────────────
// Meaningful Query 1: Filter by category + date range + risk level
router.get('/', async (req, res) => {
  try {
    const { category, riskLevel, startDate, endDate, page = 1, limit = 20 } = req.query;

    const filter = { userId: req.user._id };
    if (category) filter.category = category;
    if (riskLevel) filter.riskLevel = riskLevel;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [expenses, total] = await Promise.all([
      Expense.find(filter).sort({ date: -1 }).skip(skip).limit(Number(limit)),
      Expense.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: expenses,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/expenses/:id — Get single expense ──────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found.' });
    res.json({ success: true, data: expense });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/expenses/:id ────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found.' });
    res.json({ success: true, message: 'Expense deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
