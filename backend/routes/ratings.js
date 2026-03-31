import express from 'express';
import Rating from '../models/Rating.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const ratings = await Rating.find({ user: req.user.id });
    const result = {};
    ratings.forEach(item => {
      result[item.albumId] = item.value;
    });
    res.json({ ratings: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка загрузки оценок' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { albumId, value } = req.body;
    if (!albumId || !value) {
      return res.status(400).json({ error: 'albumId и value обязательны' });
    }

    const rating = await Rating.findOneAndUpdate(
      { user: req.user.id, albumId: Number(albumId) },
      { value: Number(value), updatedAt: new Date() },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({ rating: { albumId: rating.albumId, value: rating.value } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось сохранить оценку' });
  }
});

export default router;
