import express from 'express';
import Album from '../models/Album.js';
import seedData from '../data/albums.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const albums = await Album.find().sort({ id: 1 });
    res.json({ albums });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка загрузки альбомов' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const album = await Album.findOne({ id: Number(req.params.id) });
    if (!album) {
      return res.status(404).json({ error: 'Альбом не найден' });
    }
    res.json({ album });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка загрузки альбома' });
  }
});

router.post('/seed', async (req, res) => {
  try {
    const count = await Album.countDocuments();
    if (count > 0) {
      return res.status(200).json({ message: 'Альбомы уже загружены' });
    }
    await Album.insertMany(seedData);
    res.status(201).json({ message: 'Альбомы добавлены' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось загрузить альбомы' });
  }
});

export default router;
