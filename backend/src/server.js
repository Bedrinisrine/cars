import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import agencyRoutes from './routes/agencyRoutes.js';
import customerCarRoutes from './routes/customerCarRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import homeRoutes from './routes/homeRoutes.js';
import partnerApplicationRoutes from './routes/partnerApplicationRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../uploads');

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/agency', agencyRoutes);
app.use('/api/cars', customerCarRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/home', homeRoutes);
app.use('/api/partner-applications', partnerApplicationRoutes);

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  next(err);
});
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
