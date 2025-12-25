const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

class Product {
  static async create(productData) {
    const { supplierId, name, description, category, price, stock, minOrderQuantity, unit } = productData;
    
    const query = `
      INSERT INTO products (supplier_id, name, description, category, price, stock_quantity, min_order_quantity, unit, is_active, is_approved)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, false)
      RETURNING *
    `;
    
    const values = [supplierId, name, description, category, price, stock, minOrderQuantity || 1, unit || 'piece'];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT p.*, u.name as supplier_name, u.business_name
      FROM products p
      JOIN users u ON p.supplier_id = u.id
      WHERE p.is_active = true AND p.is_approved = true
    `;
    
    const values = [];
    let paramCount = 1;

    if (filters.category) {
      query += ` AND p.category = $${paramCount}`;
      values.push(filters.category);
      paramCount++;
    }

    if (filters.search) {
      query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
      values.push(`%${filters.search}%`);
      paramCount++;
    }

    if (filters.supplierId) {
      query += ` AND p.supplier_id = $${paramCount}`;
      values.push(filters.supplierId);
      paramCount++;
    }

    query += ` ORDER BY p.created_at DESC`;

    if (filters.limit) {
      query += ` LIMIT $${paramCount}`;
      values.push(filters.limit);
      paramCount++;
    }

    if (filters.offset) {
      query += ` OFFSET $${paramCount}`;
      values.push(filters.offset);
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  static async findById(id) {
    const query = `
      SELECT p.*, u.name as supplier_name, u.business_name, u.phone as supplier_phone
      FROM products p
      JOIN users u ON p.supplier_id = u.id
      WHERE p.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updateData).forEach(key => {
      fields.push(`${key} = $${paramCount}`);
      values.push(updateData[key]);
      paramCount++;
    });

    values.push(id);
    const query = `UPDATE products SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramCount} RETURNING *`;
    
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const query = 'UPDATE products SET is_active = false WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = Product;