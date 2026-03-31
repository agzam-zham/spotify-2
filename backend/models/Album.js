import mongoose from 'mongoose';

const trackSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  duration: {
    type: String,
    required: true,
  },
}, { _id: false });

const albumSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true,
  },
  title: {
    type: String,
    required: true,
  },
  artist: {
    type: String,
    required: true,
  },
  year: Number,
  genre: String,
  image: String,
  tracks: [trackSchema],
});

export default mongoose.model('Album', albumSchema);
