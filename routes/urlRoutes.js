const express = require('express');
const router = express.Router();
const Url = require('../models/url');

// Create short URL
router.post('/shorturls', async (req, res) => {
  try {
    const { url, shortcode, validity } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    if (shortcode) {
      const exists = await Url.findOne({ shortcode });
      if (exists) return res.status(409).json({ error: 'Shortcode already exists' });
    }

    const expiresAt = validity ? new Date(Date.now() + validity * 60000) : undefined;

    const newUrl = new Url({
      originalUrl: url,
      shortcode: shortcode || undefined,
      expiresAt
    });

    await newUrl.save();

    res.status(201).json({
      shortLink: `${req.protocol}://${req.get('host')}/${newUrl.shortcode}`,
      expiry: newUrl.expiresAt
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Redirect to original URL
router.get('/:shortcode', async (req, res) => {
  try {
    const { shortcode } = req.params;
    const urlData = await Url.findOne({ shortcode });
    if (!urlData) return res.status(404).json({ error: 'Shortcode not found' });
    if (urlData.expiresAt && new Date() > urlData.expiresAt) return res.status(410).json({ error: 'Link expired' });

    urlData.clicks.push({ timestamp: new Date() });
    await urlData.save();

    res.redirect(urlData.originalUrl);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get stats
router.get('/shorturls/:shortcode', async (req, res) => {
  try {
    const { shortcode } = req.params;
    const urlData = await Url.findOne({ shortcode });
    if (!urlData) return res.status(404).json({ error: 'Shortcode not found' });

    res.json({
      shortcode: urlData.shortcode,
      originalUrl: urlData.originalUrl,
      totalClicks: urlData.clicks.length,
      createdAt: urlData.createdAt,
      expiresAt: urlData.expiresAt,
      clicks: urlData.clicks
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
