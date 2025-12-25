const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, authorize('buyer'), orderController.createOrder);
router.get('/', authenticate, orderController.getOrders);
router.get('/:id', authenticate, orderController.getOrderById);
router.patch('/:id/status', authenticate, authorize('supplier'), orderController.updateOrderStatus);
router.post('/:id/cancel', authenticate, authorize('buyer'), orderController.cancelOrder);

module.exports = router;