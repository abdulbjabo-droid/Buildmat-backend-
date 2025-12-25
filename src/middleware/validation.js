const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      message: 'Validation failed',
      errors: errors.array() 
    });
  }
  next();
};

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Invalid email'),
  body('phone').matches(/^\+?[0-9]{10,15}$/).withMessage('Invalid phone number'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').isIn(['buyer', 'supplier']).withMessage('Role must be buyer or supplier'),
  validate
];

const loginValidation = [
  body('email').isEmail().withMessage('Invalid email'),
  body('password').notEmpty().withMessage('Password is required'),
  validate
];

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('price').isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a positive number'),
  validate
];

const orderValidation = [
  body('items').isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('paymentMethod').isIn(['online', 'cod']).withMessage('Invalid payment method'),
  body('deliveryAddress.address').notEmpty().withMessage('Delivery address is required'),
  body('deliveryAddress.contactName').notEmpty().withMessage('Contact name is required'),
  body('deliveryAddress.contactPhone').notEmpty().withMessage('Contact phone is required'),
  validate
];

module.exports = {
  registerValidation,
  loginValidation,
  productValidation,
  orderValidation
};