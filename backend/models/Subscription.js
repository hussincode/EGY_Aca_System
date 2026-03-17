import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema(
  {
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: [true, 'Player is required'],
    },
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: [true, 'Branch is required'],
    },
    sport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sport',
      required: [true, 'Sport is required'],
    },
    startDate: {
      type: Date,
      default: () => new Date(),
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    sessions: {
      type: Number,
      required: [true, 'Number of sessions is required'],
      min: 0,
      default: 0,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ['active', 'expired'],
      default: 'active',
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

subscriptionSchema.methods.updateStatus = function () {
  const now = new Date();
  const endDate = this.endDate ? new Date(this.endDate) : null;
  const expiredByDate = endDate ? endDate < now : false;
  const expiredBySessions = (this.sessions ?? 0) <= 0;
  this.status = expiredByDate || expiredBySessions ? 'expired' : 'active';
  return this.status;
};

subscriptionSchema.pre('save', function (next) {
  this.updateStatus();
  next();
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);
export default Subscription;
