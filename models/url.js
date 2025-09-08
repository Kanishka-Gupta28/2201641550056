const mongoose = require('mongoose');
const shortid = require('shortid');

const urlSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true },
  shortcode: { type: String, default: shortid.generate, unique: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: () => Date.now() + 30*60000 }, // default 30 minutes
  clicks: { type: Array, default: [] }
});

module.exports = mongoose.model('Url', urlSchema);
