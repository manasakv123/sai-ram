import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-for-development';

if (!process.env.JWT_SECRET) {
  console.warn('Warning: JWT_SECRET not found in env. Using default secret (dev only).');
}

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'No authorization header provided' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided in authorization header' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Validate token payload structure
    if (!decoded.userId) {
      return res.status(401).json({ error: 'Invalid token structure: missing userId' });
    }

    console.log('Token validated successfully for user:', decoded.userId);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token has expired' });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token signature' });
    }
    return res.status(401).json({ error: 'Authentication failed', details: error.message });
  }
};

// Try to authenticate if token present; do not return 401 if missing/invalid.
export const tryAuthenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      // no token provided — continue as anonymous
      return next();
    }

    const token = authHeader.split(' ')[1];
    if (!token) return next();

    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.userId) return next();

    console.log('Token validated (optional) for user:', decoded.userId);
    req.user = decoded;
    return next();
  } catch (error) {
    // On any error, do not block the request — proceed anonymously
    console.warn('Optional authentication failed:', error.message);
    return next();
  }
};

export const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }
    next();
  };
};
