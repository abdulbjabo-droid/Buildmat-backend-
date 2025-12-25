const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

class Order {
  static generateOrderNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `ORD-${year}${month}${day}-${random}`;
  }

  static async create(orderData) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const orderNumber = this.generateOrderNumber();
      const { buyerId, supplierId, items, paymentMethod, deliveryAddress, subtotal, deliveryFee, totalAmount, buyerNotes } = orderData;

      // Create order
      const orderQuery = `
        INSERT INTO orders (
          order_number, buyer_id, supplier_id, status, payment_method, payment_status,
          subtotal, delivery_fee, total_amount, delivery_address, delivery_landmark,
          delivery_contact_name, delivery_contact_phone, delivery_state, delivery_city, buyer_notes
        )
        VALUES ($1, $2, $3, 'pending', $4, 'pending', $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *
      `;

      const orderValues = [
        orderNumber, buyerId, supplierId, paymentMethod, subtotal, deliveryFee, totalAmount,
        deliveryAddress.address, deliveryAddress.landmark, deliveryAddress.contactName,
        deliveryAddress.contactPhone, deliveryAddress.state, deliveryAddress.city, buyerNotes
      ];

      const orderResult = await client.query(orderQuery, orderValues);
      const order = orderResult.rows[0];

      // Create order items
      for (const item of items) {
        const itemQuery = `
          INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, subtotal)
          VALUES ($1, $2, $3, $4, $5, $6)
        `;
        await client.query(itemQuery, [order.id, item.productId, item.productName, item.productPrice, item.quantity, item.subtotal]);

        // Update product stock
        await client.query('UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2', [item.quantity, item.productId]);
      }

      // Create payment record
      const paymentQuery = `
        INSERT INTO payments (order_id, user_id, payment_method, amount, status, gateway)
        VALUES ($1, $2, $3, $4, 'pending', $5)
      `;
      await client.query(paymentQuery, [order.id, buyerId, paymentMethod, totalAmount, paymentMethod === 'online' ? 'paystack' : 'cash']);

      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async findByUser(userId, role) {
    const query = `
      SELECT o.*, 
        buyer.name as buyer_name, buyer.email as buyer_email,
        supplier.name as supplier_name, supplier.business_name
      FROM orders o
      JOIN users buyer ON o.buyer_id = buyer.id
      JOIN users supplier ON o.supplier_id = supplier.id
      WHERE ${role === 'buyer' ? 'o.buyer_id' : 'o.supplier_id'} = $1
      ORDER BY o.created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  static async findById(id) {
    const query = `
      SELECT o.*, 
        buyer.name as buyer_name, buyer.email as buyer_email, buyer.phone as buyer_phone,
        supplier.name as supplier_name, supplier.business_name, supplier.phone as supplier_phone
      FROM orders o
      JOIN users buyer ON o.buyer_id = buyer.id
      JOIN users supplier ON o.supplier_id = supplier.id
      WHERE o.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async getOrderItems(orderId) {
    const query = 'SELECT * FROM order_items WHERE order_id = $1';
    const result = await pool.query(query, [orderId]);
    return result.rows;
  }

  static async updateStatus(id, status, notes) {
    const updates = ['status = $1', 'updated_at = CURRENT_TIMESTAMP'];
    const values = [status];
    let paramCount = 2;

    if (notes) {
      updates.push(`supplier_notes = $${paramCount}`);
      values.push(notes);
      paramCount++;
    }

    if (status === 'confirmed') updates.push(`confirmed_at = CURRENT_TIMESTAMP`);
    if (status === 'shipped') updates.push(`shipped_at = CURRENT_TIMESTAMP`);
    if (status === 'delivered') updates.push(`delivered_at = CURRENT_TIMESTAMP`);
    if (status === 'cancelled') updates.push(`cancelled_at = CURRENT_TIMESTAMP`);

    values.push(id);
    const query = `UPDATE orders SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    
    const result = await pool.query(query, values);
    return result.rows[0];
  }
}

module.exports = Order;