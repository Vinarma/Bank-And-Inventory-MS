import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'electrobank_secret_key_123');

      // Find user and append to request (excluding password)
      const user = await User.findById(decoded.id);
      if (!user) {
        return res.status(401).json({ error: 'Not authorized, admin user not found' });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('JWT verification error:', error.message);
      res.status(401).json({ error: 'Not authorized, token validation failed' });
    }
  } else {
    res.status(401).json({ error: 'Not authorized, no token provided' });
  }
};
