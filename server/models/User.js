const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  internId: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['intern', 'admin'], default: 'intern' },
});

module.exports = mongoose.model('User', UserSchema);
