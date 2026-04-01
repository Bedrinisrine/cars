import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const PLACEHOLDER_IMG = 'https://placehold.co/400x260/1e293b/94a3b8?text=Car';

async function main() {
  const adminPass = await bcrypt.hash('admin123', 10);
  const agencyPass = await bcrypt.hash('agency123', 10);
  const customerPass = await bcrypt.hash('customer123', 10);

  await prisma.booking.deleteMany({});
  await prisma.carImage.deleteMany({});
  await prisma.car.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.agency.deleteMany({});

  const superAdmin = await prisma.user.create({
    data: {
      name: 'Platform Admin',
      email: 'admin@carplace.com',
      password: adminPass,
      role: 'SUPER_ADMIN',
    },
  });
  console.log('Seeded SUPER_ADMIN:', superAdmin.email);

  const agency1 = await prisma.agency.create({
    data: {
      name: 'City Rides',
      description: 'Premium urban car rentals',
      phone: '+1 555-0101',
      email: 'contact@cityrides.com',
      address: '123 Main St, San Francisco',
      website: 'https://cityrides.demo',
    },
  });
  const agency2 = await prisma.agency.create({
    data: {
      name: 'Luxury Wheels',
      description: 'High-end luxury vehicles',
      phone: '+1 555-0102',
      email: 'info@luxurywheels.demo',
      address: '456 Park Ave, Los Angeles',
      website: 'https://luxurywheels.demo',
    },
  });
  const agency3 = await prisma.agency.create({
    data: {
      name: 'EcoDrive Rentals',
      description: 'Eco-friendly and electric vehicles',
      phone: '+1 555-0103',
      email: 'hello@ecodrive.demo',
      address: '789 Green Blvd, Seattle',
      website: 'https://ecodrive.demo',
    },
  });

  await prisma.user.createMany({
    data: [
      { name: 'City Rides Admin', email: 'agency1@carplace.com', password: agencyPass, role: 'AGENCY_ADMIN', agencyId: agency1.id },
      { name: 'Luxury Wheels Admin', email: 'agency2@carplace.com', password: agencyPass, role: 'AGENCY_ADMIN', agencyId: agency2.id },
      { name: 'EcoDrive Admin', email: 'agency3@carplace.com', password: agencyPass, role: 'AGENCY_ADMIN', agencyId: agency3.id },
      { name: 'Alice Customer', email: 'customer1@carplace.com', password: customerPass, role: 'CUSTOMER' },
      { name: 'Bob Customer', email: 'customer2@carplace.com', password: customerPass, role: 'CUSTOMER' },
      { name: 'Carol Customer', email: 'customer3@carplace.com', password: customerPass, role: 'CUSTOMER' },
    ],
  });
  console.log('Seeded 3 agencies + agency admins + 3 customers');

  const carsData = [
    { title: 'Tesla Model 3', brand: 'Tesla', model: 'Model 3', year: 2023, pricePerDay: 160, location: 'San Francisco, CA', agencyId: agency1.id },
    { title: 'BMW 5 Series', brand: 'BMW', model: '530i', year: 2021, pricePerDay: 140, location: 'San Francisco, CA', agencyId: agency1.id },
    { title: 'Audi Q7', brand: 'Audi', model: 'Q7', year: 2020, pricePerDay: 135, location: 'San Francisco, CA', agencyId: agency1.id },
    { title: 'Toyota Corolla', brand: 'Toyota', model: 'Corolla', year: 2018, pricePerDay: 55, location: 'San Francisco, CA', agencyId: agency1.id },
    { title: 'Mercedes C-Class', brand: 'Mercedes-Benz', model: 'C300', year: 2022, pricePerDay: 150, location: 'Los Angeles, CA', agencyId: agency2.id },
    { title: 'Porsche 911', brand: 'Porsche', model: '911', year: 2019, pricePerDay: 260, location: 'Los Angeles, CA', agencyId: agency2.id },
    { title: 'Jeep Wrangler', brand: 'Jeep', model: 'Wrangler', year: 2020, pricePerDay: 120, location: 'Los Angeles, CA', agencyId: agency2.id },
    { title: 'Range Rover Sport', brand: 'Land Rover', model: 'Range Rover Sport', year: 2021, pricePerDay: 220, location: 'Los Angeles, CA', agencyId: agency2.id },
    { title: 'Hyundai Ioniq', brand: 'Hyundai', model: 'Ioniq', year: 2022, pricePerDay: 70, location: 'Seattle, WA', agencyId: agency3.id },
    { title: 'Volkswagen ID.4', brand: 'Volkswagen', model: 'ID.4', year: 2023, pricePerDay: 95, location: 'Seattle, WA', agencyId: agency3.id },
    { title: 'Nissan Leaf', brand: 'Nissan', model: 'Leaf', year: 2021, pricePerDay: 65, location: 'Seattle, WA', agencyId: agency3.id },
    { title: 'Ford Mustang Mach-E', brand: 'Ford', model: 'Mustang Mach-E', year: 2022, pricePerDay: 110, location: 'Seattle, WA', agencyId: agency3.id },
  ];

  for (const c of carsData) {
    await prisma.car.create({
      data: {
        ...c,
        description: `${c.title} - Great condition, available for rent.`,
        images: {
          create: [{ url: PLACEHOLDER_IMG }, { url: PLACEHOLDER_IMG }],
        },
      },
    });
  }
  console.log('Seeded 12 cars with images');

  const cars = await prisma.car.findMany({ take: 3 });
  const cust1 = await prisma.user.findUnique({ where: { email: 'customer1@carplace.com' } });
  const cust2 = await prisma.user.findUnique({ where: { email: 'customer2@carplace.com' } });
  if (cars[0] && cust1) {
    await prisma.booking.create({
      data: {
        carId: cars[0].id,
        userId: cust1.id,
        startDate: new Date(),
        endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        totalPrice: cars[0].pricePerDay * 3,
        status: 'PENDING',
      },
    });
  }
  if (cars[1] && cust2) {
    await prisma.booking.create({
      data: {
        carId: cars[1].id,
        userId: cust2.id,
        startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        totalPrice: cars[1].pricePerDay * 3,
        status: 'CONFIRMED',
      },
    });
  }
  console.log('Seeded sample bookings');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
