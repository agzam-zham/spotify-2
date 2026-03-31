import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import reviewRoutes from './routes/reviews.js';
import ratingRoutes from './routes/ratings.js';
import albumRoutes from './routes/albums.js';
import Album from './models/Album.js';
import albumsSeed from './data/albums.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const normalizeMongoUri = (uri) => {
  if (!uri) return uri;
  const [base, query] = uri.split('?');
  const match = base.match(/^(mongodb(?:\+srv)?:\/\/[^/]+)(\/?)(.*)$/);
  if (!match) return uri;
  const [, prefix, slash, rest] = match;
  if (!slash || rest === '') {
    const defaultDb = '/fewfds';
    const queryString = query ? `?${query}` : '?retryWrites=true&w=majority';
    return `${prefix}${defaultDb}${queryString}`;
  }
  return uri;
};

const MONGO_URI = normalizeMongoUri(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fewfds');

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

mongoose.set('strictQuery', false);

const seedAlbums = async () => {
  try {
    const count = await Album.countDocuments();
    if (count === 0) {
      await Album.insertMany(albumsSeed);
      console.log('Albums seeded into MongoDB');
    }
  } catch (error) {
    console.error('Album seeding error:', error);
  }
};

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    await seedAlbums();
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

app.use('/api/albums', albumRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/ratings', ratingRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Fewfds backend is running' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
