import asyncHandler from 'express-async-handler';
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../config/db.js';

const subscriptionsCol = collection(db, 'subscriptions');
const playersCol = collection(db, 'players');

export const computeStatus = (subscription) => {
  const now = new Date();
  const endDate = subscription.endDate ? new Date(subscription.endDate) : null;
  const expiredByDate = endDate ? endDate < now : false;
  const expiredBySessions = (subscription.sessions ?? 0) <= 0;
  return expiredByDate || expiredBySessions ? 'expired' : 'active';
};

const populateSubscription = async (sub) => {
  const playerDoc = sub.player ? await getDoc(doc(db, 'players', sub.player)) : null;
  const branchDoc = sub.branch ? await getDoc(doc(db, 'branches', sub.branch)) : null;
  const sportDoc = sub.sport ? await getDoc(doc(db, 'sports', sub.sport)) : null;

  return {
    ...sub,
    player: playerDoc?.exists() ? { id: playerDoc.id, ...playerDoc.data() } : null,
    branch: branchDoc?.exists() ? { id: branchDoc.id, ...branchDoc.data() } : null,
    sport: sportDoc?.exists() ? { id: sportDoc.id, ...sportDoc.data() } : null,
  };
};

// @desc    Create subscription
// @route   POST /api/subscriptions
// @access  Admin/Manager
export const createSubscription = asyncHandler(async (req, res) => {
  const subscription = {
    ...req.body,
    status: computeStatus(req.body),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const ref = await addDoc(subscriptionsCol, subscription);
  const snapshot = await getDoc(ref);

  res.status(201).json({ id: snapshot.id, ...snapshot.data() });
});

// @desc    Get subscriptions with filtering
// @route   GET /api/subscriptions
// @access  Admin/Manager/Accountant
export const getSubscriptions = asyncHandler(async (req, res) => {
  const { status, player, branch, sport, search } = req.query;

  const snapshot = await getDocs(subscriptionsCol);
  let subs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  // Update status if changed
  await Promise.all(
    subs.map(async (sub) => {
      const newStatus = computeStatus(sub);
      if (newStatus !== sub.status) {
        await updateDoc(doc(db, 'subscriptions', sub.id), { status: newStatus, updatedAt: new Date().toISOString() });
        sub.status = newStatus;
      }
    })
  );

  if (status) subs = subs.filter((s) => s.status === status);
  if (player) subs = subs.filter((s) => s.player === player);
  if (branch) subs = subs.filter((s) => s.branch === branch);
  if (sport) subs = subs.filter((s) => s.sport === sport);

  if (search) {
    const playersQuery = query(playersCol, where('firstName', '>=', search), where('firstName', '<=', `${search}`));
    const playersSnapshot = await getDocs(playersQuery);
    const matchingPlayerIds = new Set(playersSnapshot.docs.map((d) => d.id));

    // Also search by lastName
    const lastNameQuery = query(playersCol, where('lastName', '>=', search), where('lastName', '<=', `${search}`));
    const lastNameSnapshot = await getDocs(lastNameQuery);
    lastNameSnapshot.docs.forEach((d) => matchingPlayerIds.add(d.id));

    subs = subs.filter((s) => matchingPlayerIds.has(s.player));
  }

  const populated = await Promise.all(subs.map(populateSubscription));

  res.json({ total: populated.length, data: populated });
});

// @desc    Get subscription by ID
// @route   GET /api/subscriptions/:id
// @access  Admin/Manager/Accountant
export const getSubscriptionById = asyncHandler(async (req, res) => {
  const subDoc = await getDoc(doc(db, 'subscriptions', req.params.id));
  if (!subDoc.exists()) {
    res.status(404);
    throw new Error('Subscription not found');
  }

  const sub = { id: subDoc.id, ...subDoc.data() };
  const status = computeStatus(sub);
  if (status !== sub.status) {
    await updateDoc(doc(db, 'subscriptions', sub.id), { status, updatedAt: new Date().toISOString() });
    sub.status = status;
  }

  const populated = await populateSubscription(sub);
  res.json(populated);
});

// @desc    Update subscription
// @route   PUT /api/subscriptions/:id
// @access  Admin/Manager
export const updateSubscription = asyncHandler(async (req, res) => {
  const subRef = doc(db, 'subscriptions', req.params.id);
  const subDoc = await getDoc(subRef);
  if (!subDoc.exists()) {
    res.status(404);
    throw new Error('Subscription not found');
  }

  const updated = { ...subDoc.data(), ...req.body };
  const status = computeStatus(updated);

  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([, value]) => value !== undefined)
  );

  await updateDoc(subRef, {
    ...updates,
    status,
    updatedAt: new Date().toISOString(),
  });

  const updatedDoc = await getDoc(subRef);
  const populated = await populateSubscription({ id: updatedDoc.id, ...updatedDoc.data() });
  res.json(populated);
});

// @desc    Delete subscription
// @route   DELETE /api/subscriptions/:id
// @access  Admin/Manager
export const deleteSubscription = asyncHandler(async (req, res) => {
  const subRef = doc(db, 'subscriptions', req.params.id);
  const subDoc = await getDoc(subRef);
  if (!subDoc.exists()) {
    res.status(404);
    throw new Error('Subscription not found');
  }

  await deleteDoc(subRef);
  res.json({ message: 'Subscription deleted' });
});
