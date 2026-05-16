const express = require('express');
const Expense = require('../models/Expense');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// ─── GET /api/analytics/summary ──────────────────────────────────────────────
// Meaningful Query 2: Aggregation — spending by category with avg risk score
router.get('/summary', async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const y = parseInt(year) || now.getFullYear();
    const m = parseInt(month) || now.getMonth() + 1;

    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 1);

    // Aggregation pipeline
    const [categoryStats, riskDistribution, monthlyTotal] = await Promise.all([
      // Per-category totals + avg risk
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lt: endDate } } },
        {
          $group: {
            _id: '$category',
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 },
            avgRiskScore: { $avg: '$riskScore' },
            maxRiskScore: { $max: '$riskScore' },
          },
        },
        { $sort: { totalAmount: -1 } },
      ]),

      // Risk level breakdown
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lt: endDate } } },
        { $group: { _id: '$riskLevel', count: { $sum: 1 }, total: { $sum: '$amount' } } },
      ]),

      // Total spending this month
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lt: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 }, avgRisk: { $avg: '$riskScore' } } },
      ]),
    ]);

    const summary = monthlyTotal[0] || { total: 0, count: 0, avgRisk: 0 };

    res.json({
      success: true,
      data: {
        month: m,
        year: y,
        totalSpent: summary.total,
        expenseCount: summary.count,
        averageRiskScore: Math.round(summary.avgRisk || 0),
        categoryBreakdown: categoryStats,
        riskDistribution,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/analytics/high-risk ────────────────────────────────────────────
// Return top high-risk expenses in the last 30 days
router.get('/high-risk', async (req, res) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const highRisk = await Expense.find({
      userId: req.user._id,
      riskLevel: 'high',
      date: { $gte: since },
    })
      .sort({ riskScore: -1 })
      .limit(10);

    res.json({ success: true, data: highRisk });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
