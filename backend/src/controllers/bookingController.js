import prisma from '../config/database.js';

const mapImg = (img) => {
  if (!img?.url) return null;
  if (img.url.startsWith('http')) return img.url;
  return '/uploads/cars/' + img.url.replace(/^.*[/\\]/, '');
};

const parseDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return { error: 'startDate and endDate are required.' };
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return { error: 'Invalid date range.' };
  }
  const days = Math.ceil((end - start) / (24 * 60 * 60 * 1000));
  if (days <= 0) return { error: 'Rental must be at least 1 day.' };
  return { start, end, days };
};

const hasConflict = async (carId, start, end) => {
  const conflict = await prisma.booking.findFirst({
    where: {
      carId,
      status: { in: ['PENDING', 'CONFIRMED'] },
      startDate: { lt: end },
      endDate: { gt: start },
    },
  });
  return Boolean(conflict);
};

/** POST /api/bookings - CUSTOMER creates booking */
export const create = async (req, res) => {
  try {
    const { carId, startDate, endDate } = req.body;
    if (!carId) return res.status(400).json({ error: 'carId is required.' });
    const car = await prisma.car.findUnique({ where: { id: carId } });
    if (!car) return res.status(404).json({ error: 'Car not found.' });
    const parsed = parseDateRange(startDate, endDate);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    const { start, end, days } = parsed;
    if (await hasConflict(carId, start, end)) {
      return res.status(400).json({ error: 'Car is not available for the selected dates.' });
    }
    const totalPrice = car.pricePerDay * days;
    const booking = await prisma.booking.create({
      data: {
        carId,
        userId: req.user.id,
        startDate: start,
        endDate: end,
        totalPrice,
        status: 'PENDING',
      },
      include: {
        car: {
          include: {
            agency: { select: { id: true, name: true } },
            images: { select: { url: true }, orderBy: { id: 'asc' } },
          },
        },
        user: { select: { id: true, name: true, email: true } },
      },
    });
    res.status(201).json({
      ...booking,
      car: {
        ...booking.car,
        images: (booking.car.images || []).map((i) => mapImg(i)),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/** GET /api/bookings/my - CUSTOMER's bookings */
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: {
        car: {
          include: {
            agency: { select: { id: true, name: true, logo: true } },
            images: { select: { url: true }, orderBy: { id: 'asc' } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(
      bookings.map((b) => ({
        ...b,
        car: {
          ...b.car,
          images: (b.car.images || []).map((i) => mapImg(i)),
        },
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
