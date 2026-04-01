import path from 'path';
import prisma from '../config/database.js';

const toImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return '/uploads/cars/' + path.basename(url);
};

const mapCar = (car) => ({
  ...car,
  pricePerDay: Number(car.pricePerDay),
  images: (car.images || []).map((img) => toImageUrl(img.url)),
});

/** GET /api/agency/me - Agency profile + current user. Strictly isolated. */
export const getMe = async (req, res) => {
  try {
    if (req.user.role !== 'AGENCY_ADMIN' || !req.user.agencyId) {
      return res.status(403).json({ error: 'Agency access required.' });
    }
    const agency = await prisma.agency.findUnique({
      where: { id: req.user.agencyId },
    });
    if (!agency) return res.status(404).json({ error: 'Agency not found.' });
    res.json({ agency, user: req.user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/** PATCH /api/agency/me - Update agency profile. Isolated. */
export const updateMe = async (req, res) => {
  try {
    if (req.user.role !== 'AGENCY_ADMIN' || !req.user.agencyId) {
      return res.status(403).json({ error: 'Agency access required.' });
    }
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
      where: { id: req.user.agencyId },
      data,
    });
    res.json(agency);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/** List cars - ONLY user's agency. */
export const listCars = async (req, res) => {
  try {
    const agencyId = req.user.agencyId;
    const cars = await prisma.car.findMany({
      where: { agencyId },
      include: {
        agency: { select: { id: true, name: true, logo: true } },
        images: { select: { url: true }, orderBy: { id: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(cars.map(mapCar));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/** Get car by id - ONLY if car.agencyId === user.agencyId */
export const getCar = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({
      where: { id: req.params.id },
      include: {
        agency: { select: { id: true, name: true, logo: true } },
        images: { select: { url: true }, orderBy: { id: 'asc' } },
      },
    });
    if (!car) return res.status(404).json({ error: 'Car not found.' });
    if (car.agencyId !== req.user.agencyId) {
      return res.status(403).json({ error: 'Access denied to this car.' });
    }
    res.json(mapCar(car));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/** Create car - under user.agencyId only */
export const createCar = async (req, res) => {
  try {
    const agencyId = req.user.agencyId;
    if (!agencyId) return res.status(403).json({ error: 'Agency required.' });
    const files = req.files || [];
    const imageUrls = files.map((f) => f.filename);
    const { title, brand, model, year, pricePerDay, location, description } = req.body;
    if (!title || !brand || !model || !year || !pricePerDay || !location) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }
    const car = await prisma.car.create({
      data: {
        title,
        brand,
        model,
        year: Number(year),
        pricePerDay: Number(pricePerDay),
        location,
        description: description || null,
        agencyId,
        images: imageUrls.length
          ? { create: imageUrls.map((url) => ({ url })) }
          : undefined,
      },
      include: {
        agency: { select: { id: true, name: true, logo: true } },
        images: { select: { url: true }, orderBy: { id: 'asc' } },
      },
    });
    res.status(201).json(mapCar(car));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/** Update car - ONLY if car.agencyId === user.agencyId */
export const updateCar = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({
      where: { id: req.params.id },
      include: { images: { select: { url: true } } },
    });
    if (!car) return res.status(404).json({ error: 'Car not found.' });
    if (car.agencyId !== req.user.agencyId) {
      return res.status(403).json({ error: 'Access denied to this car.' });
    }
    const files = req.files || [];
    const newUrls = files.map((f) => f.filename);
    let keepImages = req.body.keepImages;
    if (typeof keepImages === 'string') {
      try {
        keepImages = JSON.parse(keepImages);
      } catch {
        keepImages = keepImages ? [keepImages] : [];
      }
    }
    if (!Array.isArray(keepImages)) keepImages = [];
    const keepSet = new Set([
      ...keepImages,
      ...keepImages.map((u) => path.basename(String(u))),
    ]);
    if (keepSet.size || newUrls.length) {
      const allUrls = await prisma.carImage.findMany({ where: { carId: car.id }, select: { id: true, url: true } });
      const toDelete = allUrls.filter((img) => !keepSet.has(img.url) && !keepSet.has(path.basename(img.url)));
      if (toDelete.length) {
        await prisma.carImage.deleteMany({ where: { id: { in: toDelete.map((d) => d.id) } } });
      }
      if (newUrls.length) {
        await prisma.carImage.createMany({
          data: newUrls.map((url) => ({ carId: car.id, url })),
        });
      }
    }
    const { title, brand, model, year, pricePerDay, location, description } = req.body;
    const data = {};
    if (title != null) data.title = title;
    if (brand != null) data.brand = brand;
    if (model != null) data.model = model;
    if (year != null) data.year = Number(year);
    if (pricePerDay != null) data.pricePerDay = Number(pricePerDay);
    if (location != null) data.location = location;
    if (description != null) data.description = description;
    const updated = await prisma.car.update({
      where: { id: req.params.id },
      data,
      include: {
        agency: { select: { id: true, name: true, logo: true } },
        images: { select: { url: true }, orderBy: { id: 'asc' } },
      },
    });
    res.json(mapCar(updated));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/** Delete car - ONLY if car.agencyId === user.agencyId */
export const deleteCar = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({ where: { id: req.params.id } });
    if (!car) return res.status(404).json({ error: 'Car not found.' });
    if (car.agencyId !== req.user.agencyId) {
      return res.status(403).json({ error: 'Access denied to this car.' });
    }
    await prisma.car.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/** List bookings - ONLY for cars of user's agency */
export const listBookings = async (req, res) => {
  try {
    const agencyId = req.user.agencyId;
    const bookings = await prisma.booking.findMany({
      where: { car: { agencyId } },
      include: {
        car: {
          include: {
            images: { select: { url: true }, orderBy: { id: 'asc' } },
            agency: { select: { id: true, name: true } },
          },
        },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    const mapped = bookings.map((b) => ({
      ...b,
      car: {
        ...b.car,
        images: (b.car.images || []).map((img) => toImageUrl(img.url)),
      },
    }));
    res.json(mapped);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
