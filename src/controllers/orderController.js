const Order = require('../models/Order');
const Product = require('../models/Product');

const createOrder = async (req, res) => {
  try {
    const { items, paymentMethod, deliveryAddress, buyerNotes } = req.body;

    // Validate items and get product details
    let supplierId = null;
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      
      if (!product) {
        return res.status(400).json({ success: false, message: `Product ${item.productId} not found` });
      }

      if (product.stock_quantity < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
      }

      if (!supplierId) {
        supplierId = product.supplier_id;
      } else if (supplierId !== product.supplier_id) {
        return res.status(400).json({ success: false, message: 'All items must be from the same supplier' });
      }

      const itemSubtotal = parseFloat(product.price) * parseInt(item.quantity);
      subtotal += itemSubtotal;

      orderItems.push({
        productId: product.id,
        productName: product.name,
        productPrice: product.price,
        quantity: item.quantity,
        subtotal: itemSubtotal
      });
    }

    const deliveryFee = 0;
    const totalAmount = subtotal + deliveryFee;

    const order = await Order.create({
      buyerId: req.user.id,
      supplierId,
      items: orderItems,
      paymentMethod,
      deliveryAddress,
      subtotal,
      deliveryFee,
      totalAmount,
      buyerNotes
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.findByUser(req.user.id, req.user.role);
    res.json({ success: true, data: { orders } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.buyer_id !== req.user.id && order.supplier_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const items = await Order.getOrderItems(id);

    res.json({
      success: true,
      data: { order: { ...order, items } }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, supplierNotes } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.supplier_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const updated = await Order.updateStatus(id, status, supplierNotes);

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: { order: updated }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.buyer_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending orders can be cancelled' });
    }

    const updated = await Order.updateStatus(id, 'cancelled', reason);

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: { order: updated }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder
};