const { User } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.getAll = async (req, res) => {
  const [rows] = await User.getAll();
  res.json(rows);
};

exports.create = async (req, res) => {
  const hash = await bcrypt.hash(req.body.password, 10);
  await User.create({
    name: req.body.name,
    email: req.body.email,
    password: hash,
    role: req.body.role
  });
  res.json({ message: 'User created' });
};

exports.login = async (req, res) => {
  const [rows] = await User.findByEmail(req.body.email);
  if (!rows.length) {
    return res.status(400).json({ message: 'Email not found' });
  }

  const user = rows[0];
  const ok = await bcrypt.compare(req.body.password, user.password);
  if (!ok) {
    return res.status(400).json({ message: 'Wrong password' });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET
  );

  res.json({ token });
};
