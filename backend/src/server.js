const dns = require('node:dns');
const net = require('node:net');
const path = require('node:path');
dns.setServers(['8.8.8.8', '1.1.1.1']);
dns.setDefaultResultOrder('ipv4first');
if (typeof net.setDefaultAutoSelectFamily === 'function') net.setDefaultAutoSelectFamily(false);
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
if (!String(process.env.GOOGLE_CLIENT_ID || '').trim()) {
  console.warn('[Google Auth] GOOGLE_CLIENT_ID is missing; Google sign-in is unavailable until it is configured.');
}
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const auditAdminAction = require('./middleware/auditAdminAction');
const { expirePendingReservations } = require('./services/sizeStock');
const { startOrderEmailRetryWorker } = require('./services/orderEmailDelivery');
const { streamImage } = require('./services/gridFsStorage');

// Route files
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const homepageSettingsRoutes = require('./routes/homepageSettingsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const authRoutes = require('./routes/authRoutes');
const commerceRoutes = require('./routes/commerceRoutes');
const couponRoutes = require('./routes/couponRoutes');
const diaryRoutes = require('./routes/diaryRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');

// Connect to MongoDB Atlas
connectDB({ retryForever: true });
setTimeout(() => { expirePendingReservations().catch((error) => console.error('[Stock reservation expiry]', error.message)); }, 1000);
setInterval(() => { expirePendingReservations().catch((error) => console.error('[Stock reservation expiry]', error.message)); }, 5 * 60 * 1000).unref?.();

const app = express();

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store, max-age=0');
  next();
});

// Body and cookie parsers
app.use(express.json({
  limit: '10mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use('/api', auditAdminAction);

// CORS configuration
const configuredOrigins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
  .split(',').map((url) => url.trim().replace(/\/$/, '')).filter(Boolean);
const developmentOrigins = process.env.NODE_ENV === 'production' ? [] : [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5175'
];
const productionOrigins = [
  'https://kyraastyle.vercel.app',
  'https://kyraastyle.com',
  'https://www.kyraastyle.com',
  'https://admin-five-theta-33.vercel.app'
];
const allowedOrigins = [...new Set([...configuredOrigins, ...developmentOrigins, ...productionOrigins])];

app.use((req, res, next) => {
  const changesState = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  const origin = req.get('Origin');
  if (changesState && origin && !allowedOrigins.includes(origin.replace(/\/$/, ''))) {
    return res.status(403).json({ success: false, error: 'Request origin is not allowed.' });
  }
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman)
      if (!origin) return callback(null, true);
      
      const cleanOrigin = origin.replace(/\/$/, '');
      if (allowedOrigins.includes(cleanOrigin)) return callback(null, true);
      const error = new Error('Origin is not allowed by CORS.');
      error.statusCode = 403;
      callback(error);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Static product images must pass through CORS so browser image search can
// inspect their pixels for local matching.
const uploadsDirectory = path.resolve(process.env.UPLOADS_DIR || path.resolve(__dirname, '../uploads'));
app.get('/uploads/:folder/:filename', streamImage);
app.use('/uploads', express.static(uploadsDirectory, { maxAge: '1h' }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get(['/health', '/api/health'], (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? 'online' : 'degraded',
    timestamp: new Date().toISOString(),
    service: 'Kyraa Luxury Fashion Backend API',
    mongoConnection: databaseConnected ? 'Connected to MongoDB Atlas' : 'Database unavailable'
  });
});

// Mount Routes
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/homepage-settings', homepageSettingsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', commerceRoutes);
app.use('/api', couponRoutes);
app.use('/api', diaryRoutes);
app.use('/api/favorites', favoriteRoutes);

// Root Welcome
app.get('/', (req, res) => {
  res.json({
    name: 'Kyraa Fashion E-Commerce REST API',
    version: '1.0.0',
    documentation: {
      health: '/api/health',
      products: '/api/products',
      categories: '/api/categories',
      auth: '/api/auth',
      bag: '/api/bag',
      addresses: '/api/addresses',
      orders: '/api/orders',
      payments: '/api/payments'
    }
  });
});

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: `API endpoint '${req.originalUrl}' does not exist.`
  });
});

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`[Kyraa Backend] Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  startOrderEmailRetryWorker();
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`[Unhandled Rejection] Error: ${err.message}`);
});

module.exports = app;

