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

/** GET /api/home - Aggregated homepage data */
export const getHomeData = async (req, res) => {
  try {
    const [carsCount, agenciesCount, featuredCars, topAgencies, uniqueLocations] = await Promise.all([
      prisma.car.count(),
      prisma.agency.count(),
      prisma.car.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          agency: { select: { id: true, name: true, logo: true } },
          images: { select: { url: true }, orderBy: { id: 'asc' } },
        },
      }),
      prisma.agency.findMany({
        take: 4,
        include: {
          _count: { select: { cars: true } },
        },
      }),
      prisma.car.findMany({
        select: { location: true },
        distinct: ['location'],
      }),
    ]);

    const cities = new Set(uniqueLocations.map((c) => c.location?.split(',')[0]?.trim()).filter(Boolean)).size;

    res.json({
      stats: {
        cars: carsCount,
        agencies: agenciesCount,
        cities: cities || 1,
      },
      featuredCars: featuredCars.map(mapCar),
      topAgencies: topAgencies.map((a) => ({
        id: a.id,
        name: a.name,
        logo: a.logo,
        carsCount: a._count.cars,
        city: a.address?.split(',')[0]?.trim() || 'Multiple cities',
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
