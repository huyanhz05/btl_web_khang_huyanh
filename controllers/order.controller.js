const db = require('../config/db');
const { Order } = require('../models');

exports.create = async (req, res) => {
  const { user_id, total, items } = req.body;
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    const [order] = await conn.query(
      'INSERT INTO orders (user_id, total) VALUES (?,?)',
      [user_id, total]
    );

    for (const item of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_variant_id, price, quantity) VALUES (?,?,?,?)',
        [order.insertId, item.product_variant_id, item.price, item.quantity]
      );

      await conn.query(
        'UPDATE product_variants SET quantity = quantity - ? WHERE id = ?',
        [item.quantity, item.product_variant_id]
      );
    }

    await conn.commit();
    res.json({ message: 'Order created' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
};

exports.getByUser = async (req, res) => {
  const [rows] = await Order.getByUser(req.params.userId);
  res.json(rows);
};

exports.updateStatus = async (req, res) => {
  await Order.updateStatus(req.params.id, req.body.status);
  res.json({ message: 'Order status updated' });
};
