const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/register', async (req, res) => {
  try {
    const { internId, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ internId, password: hashed });
    res.json({ message: 'Registered successfully' });
  } catch (err) {
    res.status(400).json({ error: 'Intern ID already exists' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { internId, password } = req.body;
    const user = await User.findOne({ internId });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, internId: user.internId, role: user.role });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
