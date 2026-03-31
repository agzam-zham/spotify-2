import express from 'express';
import Review from '../models/Review.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/recent', async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 6;
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('user', 'email');

    const result = reviews.map(item => ({
      albumId: item.albumId,
      text: item.text,
      userEmail: item.user?.email || 'Гость',
      createdAt: item.createdAt,
    }));

    res.json({ reviews: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка загрузки отзывов' });
  }
});

router.get('/album/:albumId', async (req, res) => {
  try {
    const albumId = Number(req.params.albumId);
    const reviews = await Review.find({ albumId })
      .sort({ createdAt: -1 })
      .populate('user', 'email');

    const result = reviews.map(item => ({
      albumId: item.albumId,
      text: item.text,
      userEmail: item.user?.email || 'Гость',
      createdAt: item.createdAt,
    }));

    res.json({ reviews: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка загрузки отзывов альбома' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { albumId, text } = req.body;
    if (!albumId || !text) {
      return res.status(400).json({ error: 'albumId и text обязательны' });
    }

    const review = await Review.create({
      user: req.user.id,
      albumId: Number(albumId),
      text: text.trim(),
    });

    await review.populate('user', 'email');

    res.status(201).json({
      review: {
        albumId: review.albumId,
        text: review.text,
        userEmail: review.user.email,
        createdAt: review.createdAt,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось сохранить отзыв' });
  }
});

export default router;
