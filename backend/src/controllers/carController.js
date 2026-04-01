import prisma from '../config/database.js';
import path from 'path';

// DB stores only filenames (e.g. "123.jpg"); we serve from /uploads/cars/
const toPublicPath = (filename) =>
  filename ? '/uploads/cars/' + path.basename(filename) : null;

const parseFeatures = (features) => {
  if (!features) return [];
  if (Array.isArray(features)) return features;
  try {
    const parsed = JSON.parse(features);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const mapCar = (car) => {
  const price = Number(car.pricePerDay ?? car.price ?? 0);
  return {
    ...car,
    // expose both pricePerDay and price (for backward compatibility)
    pricePerDay: price,
    price,
    features: parseFeatures(car.features),
    images: (car.images || []).map((img) => toPublicPath(img.filename)),
  };
};

export const list = async (req, res) => {
  try {
    const {
      minPrice,
      maxPrice,
      brand,
      year,
      fuelType,
      location,
      search,
      page = 1,
      limit = 12,
    } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};

    if (minPrice != null) where.price = { ...where.price, gte: Number(minPrice) };
    if (maxPrice != null) where.price = { ...where.price, lte: Number(maxPrice) };
    if (brand) where.brand = { contains: brand, mode: 'insensitive' };
    if (year) where.year = Number(year);
    if (fuelType) where.fuelType = { contains: fuelType, mode: 'insensitive' };
    if (location) where.location = { contains: location, mode: 'insensitive' };
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [cars, total] = await Promise.all([
      prisma.car.findMany({
        where,
        include: {
          createdBy: { select: { id: true, name: true, phone: true } },
          images: { select: { filename: true }, orderBy: { createdAt: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
      }),
      prisma.car.count({ where }),
    ]);

    res.json({
      cars: cars.map(mapCar),
      total,
      page: Number(page),
      limit: Number(limit),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getById = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({
      where: { id: req.params.id },
      include: {
        createdBy: { select: { id: true, name: true, email: true, phone: true } },
        images: { select: { filename: true }, orderBy: { createdAt: 'asc' } },
      },
    });
    if (!car) return res.status(404).json({ error: 'Car not found.' });
    res.json(mapCar(car));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const create = async (req, res) => {
  try {
    const files = req.files || [];
    const imageNames = files.map((f) => f.filename);
    const {
      title,
      brand,
      model,
      year,
      price,
      pricePerDay,
      mileage,
      fuelType,
      transmission,
      description,
      location,
      seats,
      doors,
      features,
    } = req.body;
    const rawPrice = pricePerDay ?? price;
    if (
      !title ||
      !brand ||
      !model ||
      !year ||
      !rawPrice ||
      !mileage ||
      !fuelType ||
      !transmission ||
      !location
    ) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }
    const car = await prisma.car.create({
      data: {
        title,
        brand,
        model,
        year: Number(year),
        pricePerDay: Number(rawPrice),
        mileage: Number(mileage),
        fuelType,
        transmission,
        description: description || null,
        location,
        seats: seats != null && seats !== '' ? Number(seats) : null,
        doors: doors != null && doors !== '' ? Number(doors) : null,
        features:
          features != null && features !== ''
            ? typeof features === 'string'
              ? features
              : JSON.stringify(features)
            : null,
        createdById: req.user.id,
        images: imageNames.length
          ? { create: imageNames.map((filename) => ({ filename })) }
          : undefined,
      },
      include: {
        createdBy: { select: { id: true, name: true, phone: true } },
        images: { select: { filename: true }, orderBy: { createdAt: 'asc' } },
      },
    });
    res.status(201).json(mapCar(car));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const update = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({
      where: { id: req.params.id },
      include: { images: { select: { filename: true } } },
    });
    if (!car) return res.status(404).json({ error: 'Car not found.' });
    if (car.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not allowed to edit this listing.' });
    }
    const files = req.files || [];
    const newImages = files.map((f) => f.filename);
    let existingImages = req.body.keepImages;
    if (typeof existingImages === 'string') {
      try {
        existingImages = JSON.parse(existingImages);
      } catch {
        existingImages = existingImages ? [existingImages] : [];
      }
    }
    if (!Array.isArray(existingImages)) existingImages = [];
    const {
      title,
      brand,
      model,
      year,
      price,
      pricePerDay,
      mileage,
      fuelType,
      transmission,
      description,
      location,
      seats,
      doors,
      features,
    } = req.body;
    const data = {};
    if (title != null) data.title = title;
    if (brand != null) data.brand = brand;
    if (model != null) data.model = model;
    if (year != null) data.year = Number(year);
    if (pricePerDay != null || price != null) {
      const rawPrice = pricePerDay ?? price;
      data.pricePerDay = Number(rawPrice);
    }
    if (mileage != null) data.mileage = Number(mileage);
    if (fuelType != null) data.fuelType = fuelType;
    if (transmission != null) data.transmission = transmission;
    if (description != null) data.description = description;
    if (location != null) data.location = location;
    if (seats != null) data.seats = seats === '' ? null : Number(seats);
    if (doors != null) data.doors = doors === '' ? null : Number(doors);
    if (features != null) {
      data.features =
        features === ''
          ? null
          : typeof features === 'string'
          ? features
          : JSON.stringify(features);
    }

    // If keepImages provided, delete images not in keep list.
    // Then add any newly uploaded images.
    if (existingImages.length || newImages.length) {
      await prisma.carImage.deleteMany({
        where: {
          carId: car.id,
          ...(existingImages.length ? { NOT: { filename: { in: existingImages } } } : {}),
        },
      });
      if (newImages.length) {
        await prisma.carImage.createMany({
          data: newImages.map((filename) => ({ carId: car.id, filename })),
        });
      }
    }

    const updated = await prisma.car.update({
      where: { id: req.params.id },
      data,
      include: {
        createdBy: { select: { id: true, name: true, phone: true } },
        images: { select: { filename: true }, orderBy: { createdAt: 'asc' } },
      },
    });
    res.json(mapCar(updated));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Simple availability check for a given car and date range
export const checkAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required (ISO strings).' });
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ error: 'Invalid date range.' });
    }

    const car = await prisma.car.findUnique({ where: { id } });
    if (!car) return res.status(404).json({ error: 'Car not found.' });

    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        carId: id,
        status: 'CONFIRMED',
        startDate: { lt: end },
        endDate: { gt: start },
      },
    });

    const conflictingBlock = await prisma.availabilityBlock.findFirst({
      where: {
        carId: id,
        startDate: { lt: end },
        endDate: { gt: start },
      },
    });

    const available = !conflictingBooking && !conflictingBlock;
    res.json({ available });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const remove = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({ where: { id: req.params.id } });
    if (!car) return res.status(404).json({ error: 'Car not found.' });
    if (car.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not allowed to delete this listing.' });
    }
    await prisma.car.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
