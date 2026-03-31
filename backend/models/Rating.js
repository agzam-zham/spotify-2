import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  albumId: {
    type: Number,
    required: true,
  },
  value: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  updatedAt: {
    type: Date,
    default: () => new Date(),
  },
});

ratingSchema.index({ user: 1, albumId: 1 }, { unique: true });

export default mongoose.model('Rating', ratingSchema);
