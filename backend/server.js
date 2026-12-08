require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Middleware
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

// Routers
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

// Register the async event listener once at server start (Task 5c).
require('./listeners/notificationListener');

const app = express();

// Global middleware order (order matters):
app.use(cors());
app.use(requestLogger); // 1) global logger
app.use(express.json()); // 2) body parser

// 3) routers mounted at /api/v1
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// Health check
app.get('/api/v1/health', (req, res) => res.json({ success: true, message: 'SwiftParcel API is running' }));

// 4) 404 handler for unknown routes
app.use(notFound);

// 5) global error handler (last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`[SERVER] SwiftParcel API listening on port ${PORT}`));
});
