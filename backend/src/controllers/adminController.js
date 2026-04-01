import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';

export const createAgency = async (req, res) => {
  try {
    const {
      name,
      logo,
      description,
      phone,
      email,
      address,
      website,
      adminEmail,
      adminName,
      adminPassword,
    } = req.body;
    if (!name || !adminEmail || !adminName || !adminPassword) {
      return res.status(400).json({
        error: 'name, adminEmail, adminName and adminPassword are required.',
      });
    }
    const existingUser = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (existingUser) {
      return res.status(400).json({ error: 'Admin email already in use.' });
    }
    const agency = await prisma.agency.create({
      data: {
        name,
        logo: logo || null,
        description: description || null,
        phone: phone || null,
        email: email || null,
        address: address || null,
        website: website || null,
      },
    });
    const hashed = await bcrypt.hash(adminPassword, 10);
    const adminUser = await prisma.user.create({
      data: {
        name: adminName,
        email: adminEmail,
        password: hashed,
        role: 'AGENCY_ADMIN',
        agencyId: agency.id,
      },
      select: { id: true, email: true, name: true, role: true, agencyId: true },
    });
    res.status(201).json({
      agency,
      adminUser,
      credentials: {
        email: adminEmail,
        password: adminPassword,
        message: 'Save these credentials. They cannot be retrieved later.',
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const listAgencies = async (req, res) => {
  try {
    const agencies = await prisma.agency.findMany({
      include: {
        _count: { select: { cars: true, users: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(agencies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAgency = async (req, res) => {
  try {
    const agency = await prisma.agency.findUnique({
      where: { id: req.params.id },
      include: {
        users: { select: { id: true, name: true, email: true, role: true } },
        _count: { select: { cars: true } },
      },
    });
    if (!agency) return res.status(404).json({ error: 'Agency not found.' });
    res.json(agency);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateAgency = async (req, res) => {
  try {
    const { name, logo, description, phone, email, address, website } = req.body;
    const data = {};
    if (name != null) data.name = name;
    if (logo != null) data.logo = logo;
    if (description != null) data.description = description;
    if (phone != null) data.phone = phone;
    if (email != null) data.email = email;
    if (address != null) data.address = address;
    if (website != null) data.website = website;
    const agency = await prisma.agency.update({
      where: { id: req.params.id },
      data,
    });
    res.json(agency);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteAgency = async (req, res) => {
  try {
    await prisma.agency.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const listUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        agencyId: true,
        agency: { select: { id: true, name: true } },
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const stats = async (req, res) => {
  try {
    const [agenciesCount, usersCount, carsCount, bookingsCount] = await Promise.all([
      prisma.agency.count(),
      prisma.user.count(),
      prisma.car.count(),
      prisma.booking.count(),
    ]);
    res.json({
      agencies: agenciesCount,
      users: usersCount,
      cars: carsCount,
      bookings: bookingsCount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const listPartnerApplications = async (req, res) => {
  try {
    const applications = await prisma.agencyApplication.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
