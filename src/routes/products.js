const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProductById);

router.post('/', authenticate, authorize('supplier', 'admin'), productController.createProduct);
router.put('/:id', authenticate, authorize('supplier', 'admin'), productController.updateProduct);
router.delete('/:id', authenticate, authorize('supplier', 'admin'), productController.deleteProduct);

module.exports = router;