import prisma from '../config/database.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isValidEmail = (email) => emailRegex.test(String(email).trim());

export const create = async (req, res) => {
  try {
    const raw = req.body || {};
    const agencyName = String(raw.agencyName || '').trim();
    const contactName = String(raw.contactName || '').trim();
    const email = String(raw.email || '').trim();
    const phone = String(raw.phone || '').trim();
    const city = String(raw.city || '').trim();
    const website = raw.website ? String(raw.website).trim() : null;
    const fleetSize = raw.fleetSize ? String(raw.fleetSize).trim() : null;
    const message = raw.message ? String(raw.message).trim() : null;

    if (!agencyName || !contactName || !email || !phone || !city) {
      return res
        .status(400)
        .json({ error: 'agencyName, contactName, email, phone and city are required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email address.' });
    }

    await prisma.agencyApplication.create({
      data: {
        agencyName,
        contactName,
        email,
        phone,
        city,
        website,
        fleetSize,
        message,
      },
    });

    res.status(201).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

