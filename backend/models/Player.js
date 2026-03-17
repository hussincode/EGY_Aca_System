import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Player name is required'],
      trim: true,
    },
    age: {
      type: Number,
      min: 1,
      max: 120,
    },
    phone: {
      type: String,
      trim: true,
    },
    sport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sport',
      required: [true, 'Sport is required'],
    },
  },
  {
    timestamps: true,
  }
);

const Player = mongoose.model('Player', playerSchema);
export default Player;
