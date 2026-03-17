import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: [true, 'Player is required'],
    },
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
      required: [true, 'Subscription is required'],
    },
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
    },
    sport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sport',
    },
    coach: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
    },
    attendedAt: {
      type: Date,
      default: () => new Date(),
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;
