import asyncHandler from 'express-async-handler';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/db.js';

const playersCol = collection(db, 'players');
const subscriptionsCol = collection(db, 'subscriptions');
const financeCol = collection(db, 'finance');

const computeSubscriptionStatus = (sub) => {
  const now = new Date();
  const endDate = sub.endDate ? new Date(sub.endDate) : null;
  const expiredByDate = endDate ? endDate < now : false;
  const expiredBySessions = (sub.sessions ?? 0) <= 0;
  return expiredByDate || expiredBySessions ? 'expired' : 'active';
};

// @desc    Dashboard summary
// @route   GET /api/dashboard/summary
// @access  Admin/Manager
export const getDashboardSummary = asyncHandler(async (req, res) => {
  const now = new Date();
  const soonLimit = new Date();
  soonLimit.setDate(soonLimit.getDate() + 30);

  const playerSnapshot = await getDocs(playersCol);
  const totalPlayers = playerSnapshot.size;

  const subSnapshot = await getDocs(subscriptionsCol);
  const subscriptions = subSnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  const activeSubscriptions = subscriptions.filter((s) => computeSubscriptionStatus(s) === 'active').length;

  const financeSnapshot = await getDocs(financeCol);
  const financeRecords = financeSnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  const revenue = financeRecords
    .filter((r) => r.type === 'income')
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const expense = financeRecords
    .filter((r) => r.type === 'expense')
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  const counts = subscriptions.reduce(
    (acc, sub) => {
      const status = computeSubscriptionStatus(sub);
      const endDate = sub.endDate ? new Date(sub.endDate) : null;
      const lowSessions = (sub.sessions ?? 0) > 0 && (sub.sessions ?? 0) <= 3;
      const inSoonWindow = endDate ? endDate <= soonLimit : false;

      if (status === 'expired') {
        acc.expired += 1;
      } else if (lowSessions || inSoonWindow) {
        acc.soon += 1;
      } else {
        acc.active += 1;
      }

      return acc;
    },
    { expired: 0, soon: 0, active: 0 }
  );

  res.json({
    totalPlayers,
    activeSubscriptions,
    revenue,
    expense,
    netBalance: revenue - expense,
    expiringSubscriptions: counts.soon,
    expiredSubscriptions: counts.expired,
  });
});

// @desc    Get chart data for dashboard
// @route   GET /api/dashboard/chart
// @access  Admin/Manager
export const getDashboardChart = asyncHandler(async (req, res) => {
  const now = new Date();
  const soonLimit = new Date();
  soonLimit.setDate(soonLimit.getDate() + 30);

  const subSnapshot = await getDocs(subscriptionsCol);
  const subscriptions = subSnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  const counts = subscriptions.reduce(
    (acc, sub) => {
      const status = computeSubscriptionStatus(sub);
      const endDate = sub.endDate ? new Date(sub.endDate) : null;
      const lowSessions = (sub.sessions ?? 0) > 0 && (sub.sessions ?? 0) <= 3;
      const inSoonWindow = endDate ? endDate <= soonLimit : false;

      if (status === 'expired') {
        acc.expired += 1;
      } else if (lowSessions || inSoonWindow) {
        acc.soon += 1;
      } else {
        acc.active += 1;
      }

      return acc;
    },
    { expired: 0, soon: 0, active: 0 }
  );

  res.json(counts);
});
