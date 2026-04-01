import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import prisma from '../config/database.js';
import { validateRegister } from '../utils/validateRegister.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isValidEmail = (email) => emailRegex.test(String(email).trim());

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClient = googleClientId ? new OAuth2Client(googleClientId) : null;

/** Only CUSTOMER can self-register. Agencies cannot self-register. */
export const register = async (req, res, next) => {
  try {
    const validation = validateRegister(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    const { name, email, password } = validation;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, name, role: 'CUSTOMER', authProvider: 'LOCAL' },
      select: { id: true, email: true, name: true, role: true, agencyId: true },
    });
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const email = String(req.body.email ?? '').trim();
    const password = String(req.body.password ?? '').trim();

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { agency: { select: { id: true, name: true, logo: true } } },
    });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        agencyId: user.agencyId,
        agency: user.agency,
      },
      token,
    });
  } catch (err) {
    next(err);
  }
};

export const googleLogin = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!googleClient || !googleClientId) {
      return res.status(500).json({ error: 'Google auth is not configured on the server' });
    }
    if (!idToken) {
      return res.status(400).json({ error: 'Missing idToken' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: googleClientId,
    });
    const payload = ticket.getPayload();
    if (!payload) {
      return res.status(400).json({ error: 'Invalid Google token' });
    }
    const googleId = payload.sub;
    const email = String(payload.email ?? '').trim();
    const name = String(payload.name || email.split('@')[0] || '').trim() || 'Google user';

    if (!googleId) {
      return res.status(400).json({ error: 'Missing Google user id' });
    }
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Google account must have a valid email' });
    }

    let user = await prisma.user.findUnique({ where: { googleId } });
    if (!user) {
      const existingByEmail = await prisma.user.findUnique({ where: { email } });
      if (existingByEmail) {
        user = await prisma.user.update({
          where: { id: existingByEmail.id },
          data: { googleId, authProvider: 'GOOGLE' },
        });
      }
    }
    if (!user) {
      const randomSecret = await bcrypt.hash(googleId + (process.env.JWT_SECRET || ''), 10);
      user = await prisma.user.create({
        data: {
          name,
          email,
          password: randomSecret,
          role: 'CUSTOMER',
          googleId,
          authProvider: 'GOOGLE',
        },
      });
    }

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: { agency: { select: { id: true, name: true, logo: true } } },
    });

    const token = jwt.sign({ userId: fullUser.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({
      user: {
        id: fullUser.id,
        email: fullUser.email,
        name: fullUser.name,
        role: fullUser.role,
        agencyId: fullUser.agencyId,
        agency: fullUser.agency,
      },
      token,
    });
  } catch (err) {
    next(err);
  }
};
