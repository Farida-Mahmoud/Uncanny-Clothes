const { body, param, query, validationResult } = require('express-validator');

//  Common validation handler
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};

//  Validation rules for user registration
exports.registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
    .isLength({ max: 50 }).withMessage('Name cannot exceed 50 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('phoneNumber')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^\+?[1-9]\d{1,14}$/).withMessage('Please provide a valid phone number with country code'),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[a-z]/).withMessage('Must contain a lowercase letter')
    .matches(/[A-Z]/).withMessage('Must contain an uppercase letter')
    .matches(/\d/).withMessage('Must contain a number')
    .matches(/[!@#$%^&*]/).withMessage('Must contain a special character'),

  body('passwordConfirm')
    .notEmpty().withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.password) throw new Error('Passwords do not match');
      return true;
    })
];

//  Validation rules for user login
exports.loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),

  body('password')
    .notEmpty().withMessage('Password is required')
];

//  Update user profile
exports.updateProfileRules = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
    .isLength({ max: 50 }).withMessage('Name cannot exceed 50 characters'),

  body('phoneNumber')
    .optional()
    .trim()
    .matches(/^\+?[1-9]\d{1,14}$/).withMessage('Please provide a valid phone number with country code'),

  body('currentPassword')
    .if(body('newPassword').exists())
    .notEmpty().withMessage('Current password is required when changing password'),

  body('newPassword')
    .optional()
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
    .matches(/[a-z]/).withMessage('Must contain a lowercase letter')
    .matches(/[A-Z]/).withMessage('Must contain an uppercase letter')
    .matches(/\d/).withMessage('Must contain a number')
    .matches(/[!@#$%^&*]/).withMessage('Must contain a special character')
];

//  Update user (admin)
exports.updateUserRules = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
    .isLength({ max: 50 }).withMessage('Name cannot exceed 50 characters'),

  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('phoneNumber')
    .optional()
    .trim()
    .matches(/^\+?[1-9]\d{1,14}$/).withMessage('Please provide a valid phone number with country code'),
],

// Address validation
exports.addressValidations = {
  addAddress: [
    body('label')
      .trim()
      .notEmpty().withMessage('Address label is required')
      .isIn(['home', 'work', 'other']).withMessage('Label must be one of: home, work, or other'),

    body('street')
      .trim()
      .notEmpty().withMessage('Street address is required')
      .isLength({ max: 200 }).withMessage('Street cannot exceed 200 characters'),

    body('city')
      .trim()
      .notEmpty().withMessage('City is required')
      .isLength({ max: 100 }).withMessage('City name cannot exceed 100 characters'),

    body('state')
      .optional()
      .trim()
      .isLength({ max: 100 }).withMessage('State cannot exceed 100 characters'),

    body('zip')
      .trim()
      .notEmpty().withMessage('ZIP/Postal code is required')
      .matches(/^[a-zA-Z0-9\-\s]+$/).withMessage('Invalid ZIP/Postal code format'),

    body('country')
      .trim()
      .notEmpty().withMessage('Country is required')
      .isLength({ max: 100 }).withMessage('Country cannot exceed 100 characters'),

    body('isDefault')
      .optional()
      .isBoolean().withMessage('isDefault must be a boolean')
  ],

  updateAddress: [
    param('addressId')
      .isMongoId().withMessage('Invalid address ID'),

    body('label')
      .optional()
      .trim()
      .isIn(['home', 'work', 'other']).withMessage('Label must be one of: home, work, or other'),

    body('street')
      .optional()
      .trim()
      .isLength({ max: 200 }).withMessage('Street cannot exceed 200 characters'),

    body('city')
      .optional()
      .trim()
      .isLength({ max: 100 }).withMessage('City name cannot exceed 100 characters'),

    body('state')
      .optional()
      .trim()
      .isLength({ max: 100 }).withMessage('State cannot exceed 100 characters'),

    body('zip')
      .optional()
      .trim()
      .matches(/^[a-zA-Z0-9\-\s]+$/).withMessage('Invalid ZIP/Postal code format'),

    body('country')
      .optional()
      .trim()
      .isLength({ max: 100 }).withMessage('Country cannot exceed 100 characters'),

    body('isDefault')
      .optional()
      .isBoolean().withMessage('isDefault must be a boolean')
  ]
};

// Common validations
exports.commonValidations = {
  idParam: (paramName = 'id') => [
    param(paramName).isMongoId().withMessage(`Invalid ${paramName}`)
  ],
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 }).withMessage('Page must be positive integer')
      .toInt(),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
      .toInt()
  ]
};
