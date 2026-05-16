const mongoose = require('mongoose');

// ─── Risk Evaluation Logic ────────────────────────────────────────────────────
// Risk is computed from:
//   1. Amount vs user's monthly budget
//   2. Category risk weight
//   3. Frequency of same-category spending in last 30 days
//
// Risk Score (0–100) → LOW (<35) | MEDIUM (35–69) | HIGH (≥70)
// ─────────────────────────────────────────────────────────────────────────────

const CATEGORY_RISK_WEIGHTS = {
  food: 10,
  transport: 15,
  entertainment: 30,
  shopping: 35,
  healthcare: 5,
  education: 10,
  utilities: 10,
  rent: 20,
  travel: 40,
  other: 20,
};

const expenseSchema = new mongoose.Schema(
  {
    // ─── User ref (stored as string to stay Basic / 1-collection) ──────────
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
      index: true,
    },

    // ─── Core fields ─────────────────────────────────────────────────────
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be positive'],
    },
    category: {
      type: String,
      required: true,
      enum: Object.keys(CATEGORY_RISK_WEIGHTS),
      lowercase: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    note: {
      type: String,
      maxlength: [300, 'Note cannot exceed 300 characters'],
      default: '',
    },
    monthlyBudget: {
      type: Number,
      required: true,
      min: [1, 'Monthly budget must be positive'],
    },

    // ─── Risk Evaluation (computed & stored) ─────────────────────────────
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
    },
    riskBreakdown: {
      amountScore: Number,    // contribution from amount vs budget
      categoryScore: Number,  // contribution from category weight
      frequencyScore: Number, // contribution from spending frequency
    },
  },
  { timestamps: true }
);

// ─── Static: compute risk score ───────────────────────────────────────────────
expenseSchema.statics.evaluateRisk = function (amount, category, monthlyBudget, frequencyCount) {
  // 1. Amount component (0–40): % of budget spent in single expense
  const budgetRatio = Math.min(amount / monthlyBudget, 1);
  const amountScore = Math.round(budgetRatio * 40);

  // 2. Category component (0–40): inherent risk of the spending category
  const categoryScore = Math.round(((CATEGORY_RISK_WEIGHTS[category] || 20) / 40) * 40);

  // 3. Frequency component (0–20): how many times same category spent this month
  // >5 times → full 20 points, scales linearly
  const frequencyScore = Math.min(Math.round((frequencyCount / 5) * 20), 20);

  const total = amountScore + categoryScore + frequencyScore;

  let riskLevel;
  if (total < 35) riskLevel = 'low';
  else if (total < 70) riskLevel = 'medium';
  else riskLevel = 'high';

  return {
    riskScore: total,
    riskLevel,
    riskBreakdown: { amountScore, categoryScore, frequencyScore },
  };
};

// ─── Indexes for meaningful queries ──────────────────────────────────────────
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1, date: -1 });
expenseSchema.index({ userId: 1, riskLevel: 1 });

const Expense = mongoose.model('Expense', expenseSchema);
module.exports = Expense;
