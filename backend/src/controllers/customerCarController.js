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

/** Public listing - all cars with agency info */
export const list = async (req, res) => {
  try {
    const { page = 1, limit = 12, brand, minPrice, maxPrice, location, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (brand) where.brand = { contains: brand, mode: 'insensitive' };
    if (minPrice != null) where.pricePerDay = { ...where.pricePerDay, gte: Number(minPrice) };
    if (maxPrice != null) where.pricePerDay = { ...where.pricePerDay, lte: Number(maxPrice) };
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
          agency: { select: { id: true, name: true, logo: true } },
          images: { select: { url: true }, orderBy: { id: 'asc' } },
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

/** Public car detail */
export const getById = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({
      where: { id: req.params.id },
      include: {
        agency: { select: { id: true, name: true, logo: true, phone: true, email: true } },
        images: { select: { url: true }, orderBy: { id: 'asc' } },
      },
    });
    if (!car) return res.status(404).json({ error: 'Car not found.' });
    res.json(mapCar(car));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
