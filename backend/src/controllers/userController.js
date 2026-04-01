import prisma from '../config/database.js';

/** GET /api/users/me - Current user profile (any authenticated role) */
export const me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        agencyId: true,
        agency: { select: { id: true, name: true, logo: true } },
      },
    });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
