import jwt from 'jsonwebtoken';
import prisma from '../config/database.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        agencyId: true,
      },
    });
    if (!user) {
      return res.status(401).json({ error: 'User not found.' });
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired.' });
    }
    return res.status(401).json({ error: 'Invalid token.' });
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions.' });
  }
  next();
};

export const requireSuperAdmin = requireRole('SUPER_ADMIN');
export const requireAgencyAdmin = requireRole('AGENCY_ADMIN');
export const requireCustomer = requireRole('CUSTOMER');

/** Enforces agency isolation: AGENCY_ADMIN can only access their own agency's data. */
export const requireAgencyIsolation = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
  if (req.user.role !== 'AGENCY_ADMIN') return next();
  if (!req.user.agencyId) {
    return res.status(403).json({ error: 'Agency admin has no agency assigned.' });
  }
  next();
};

/** Rejects if target agencyId does not match user's agency (for AGENCY_ADMIN). */
export const assertAgencyAccess = (agencyId) => (req, res, next) => {
  if (req.user.role === 'SUPER_ADMIN') return next();
  if (req.user.role === 'AGENCY_ADMIN' && req.user.agencyId === agencyId) return next();
  return res.status(403).json({ error: 'Access denied to this agency.' });
};
