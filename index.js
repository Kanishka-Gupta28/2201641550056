const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const logger = require('./middleware/logger');
const urlRoutes = require('./routes/urlRoutes');

const app = express();
app.use(express.json());
app.use(logger);
app.use('/', urlRoutes);

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    console.log(`Server running on http://localhost:${PORT}`);
    app.listen(PORT);
  })
  .catch(err => console.error(err));
