// Main Express application entry point
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const { Server } = require('socket.io');
require('dotenv').config();

if (process.env.DEMO_MODE !== 'false' && !process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'nazarlocal-local-demo-secret';
}

const authRoutes = require('./routes/auth');
const reportRoutes = require('./routes/reports');
const eventRoutes = require('./routes/events');
const alertRoutes = require('./routes/alerts');
const adminRoutes = require('./routes/admin');
const notificationRoutes = require('./routes/notifications');
const areaSummaryRoutes = require('./routes/areaSummary');
const { setupSocketHandlers } = require('./sockets/socketHandlers');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

// Make io accessible throughout app
app.set('io', io);

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false,
}));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files statically
app.use('/uploads', express.static('uploads'));

// Apply rate limiting to all API routes
app.use('/api/', apiLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/area-summary', areaSummaryRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), mode: process.env.DEMO_MODE === 'true' ? 'demo' : 'production' });
});

// Setup socket handlers
setupSocketHandlers(io);

// Error handler must be last
app.use(errorHandler);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 NazarLocal server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready`);
  console.log(`🗺️  Demo mode: ${process.env.DEMO_MODE === 'true' ? 'ON' : 'OFF'}`);
});

module.exports = { app, server, io };
