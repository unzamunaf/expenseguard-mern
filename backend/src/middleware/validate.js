const { body, validationResult } = require('express-validator');

// Middleware 2b: Input validation (complements morgan logging as Middleware 2a)
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, msg: e.msg })),
    });
  }
  next();
};

const validateSignup = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('monthlyBudget').optional().isFloat({ min: 1 }).withMessage('Budget must be positive'),
  handleValidation,
];

const validateLogin = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidation,
];

const validateExpense = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('category')
    .isIn(['food','transport','entertainment','shopping','healthcare','education','utilities','rent','travel','other'])
    .withMessage('Invalid category'),
  body('date').isISO8601().withMessage('Valid date required'),
  body('monthlyBudget').isFloat({ min: 1 }).withMessage('Monthly budget must be provided'),
  body('note').optional().isLength({ max: 300 }),
  handleValidation,
];

module.exports = { validateSignup, validateLogin, validateExpense };
