import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import authRoutes from './routes/authRoutes.js';
import rideRoutes from './routes/rideRoutes.js';
import storyRoutes from './routes/storyRoutes.js';
import { supabase } from './config/supabase.js';
import http from 'http';
import fs from 'fs';

dotenv.config();

// Test database connection
async function testDatabaseConnection() {
  try {
    const { data, error } = await supabase.from('rides').select('count').limit(1);
    if (error) throw error;
    console.log('Database connection test successful');
    return true;
  } catch (error) {
    console.error('Database connection test failed:', error);
    return false;
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS with specific origin
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Ensure uploads directory exists so multer can write files there
const uploadsDir = join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Created uploads directory at', uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

// Test route to verify basic Express functionality
app.get('/api/test', (req, res) => {
  res.json({ message: 'Basic route test successful' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/stories', storyRoutes);

app.get('/api/health', async (req, res) => {
  console.log('Health check request received');
  try {
    console.log('Attempting database connection...');
    const { data, error } = await supabase
      .from('rides')
      .select('id')
      .limit(1);
    
    if (error) {
      console.error('Database query error:', error);
      throw error;
    }
    
    console.log('Database connection successful');
    res.json({ 
      status: 'OK', 
      message: 'Gadi Dundo API is running',
      dbConnection: 'OK',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({ 
      status: 'Error', 
      message: 'Database connection error',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Global error handler for unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Global error handler for uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

// Enhanced error middleware
app.use((err, req, res, next) => {
  console.error('Error details:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    body: req.body,
    query: req.query,
    headers: req.headers,
    timestamp: new Date().toISOString()
  });

  // Send detailed error in development, generic in production
  const isProduction = process.env.NODE_ENV === 'production';
  res.status(500).json({
    error: isProduction ? 'Internal server error' : err.message,
    path: req.path,
    timestamp: new Date().toISOString(),
    ...(isProduction ? {} : { stack: err.stack })
  });
});

const startServer = async () => {
  try {
    // Test database connection before starting server
    const dbConnected = await testDatabaseConnection();
    if (!dbConnected) {
      console.error('Failed to connect to database. Server will not start.');
      process.exit(1);
    }

  // Create HTTP server explicitly
  const server = http.createServer(app);

    server.listen(PORT, () => {
      console.log(`Server running and listening on http://localhost:${PORT}`);
      console.log('Environment:', {
        NODE_ENV: process.env.NODE_ENV || 'development',
        CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
        HAS_JWT_SECRET: !!process.env.JWT_SECRET,
        HAS_SUPABASE_URL: !!process.env.SUPABASE_URL,
        HAS_SUPABASE_KEY: !!process.env.SUPABASE_ANON_KEY
      });
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use`);
      } else {
        console.error('Server error:', error);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle process termination
process.on('SIGTERM', () => {
  console.info('SIGTERM signal received.');
  process.exit(0);
});

startServer().catch(error => {
  console.error('Server startup failed:', error);
  process.exit(1);
});

// Error logging is now handled in the startServer function
