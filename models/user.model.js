const db = require('../config/db');

module.exports = {
  findByEmail(email) {
    return db.query('SELECT * FROM users WHERE email=?', [email]);
  },

  findById(id) {
    return db.query('SELECT id, name, email, role FROM users WHERE id=?', [id]);
  },

  create(data) {
    return db.query(`
      INSERT INTO users (name, email, password, role)
      VALUES (?,?,?,?)
    `, [
      data.name,
      data.email,
      data.password,
      data.role || 'customer'
    ]);
  }
};
