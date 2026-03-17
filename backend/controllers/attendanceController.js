import asyncHandler from 'express-async-handler';
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../config/db.js';

import { computeStatus } from './subscriptionController.js';

const attendanceCol = collection(db, 'attendance');
const subscriptionsCol = collection(db, 'subscriptions');

const populateAttendance = async (record) => {
  const playerDoc = record.player ? await getDoc(doc(db, 'players', record.player)) : null;
  const subDoc = record.subscription ? await getDoc(doc(db, 'subscriptions', record.subscription)) : null;
  const branchDoc = record.branch ? await getDoc(doc(db, 'branches', record.branch)) : null;
  const sportDoc = record.sport ? await getDoc(doc(db, 'sports', record.sport)) : null;

  return {
    ...record,
    player: playerDoc?.exists() ? { id: playerDoc.id, ...playerDoc.data() } : null,
    subscription: subDoc?.exists() ? { id: subDoc.id, ...subDoc.data() } : null,
    branch: branchDoc?.exists() ? { id: branchDoc.id, ...branchDoc.data() } : null,
    sport: sportDoc?.exists() ? { id: sportDoc.id, ...sportDoc.data() } : null,
  };
};

// @desc    Record attendance and deduct session
// @route   POST /api/attendance
// @access  Admin/Coach
export const recordAttendance = asyncHandler(async (req, res) => {
  const { playerId, subscriptionId, coachId, notes } = req.body;

  const subscriptionRef = doc(db, 'subscriptions', subscriptionId);
  const subscriptionSnap = await getDoc(subscriptionRef);
  if (!subscriptionSnap.exists()) {
    res.status(404);
    throw new Error('Subscription not found');
  }

  const subscription = { id: subscriptionSnap.id, ...subscriptionSnap.data() };
  const updatedSessions = Math.max(0, (subscription.sessions ?? 0) - 1);
  const updatedStatus = computeStatus({ ...subscription, sessions: updatedSessions });

  await updateDoc(subscriptionRef, {
    sessions: updatedSessions,
    status: updatedStatus,
    updatedAt: new Date().toISOString(),
  });

  const attendanceRef = await addDoc(attendanceCol, {
    player: playerId,
    subscription: subscriptionId,
    branch: subscription.branch,
    sport: subscription.sport,
    coach: coachId,
    notes,
    attendedAt: new Date().toISOString(),
  });

  const attendanceSnap = await getDoc(attendanceRef);
  res.status(201).json({ id: attendanceSnap.id, ...attendanceSnap.data() });
});

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Admin/Coach
export const getAttendanceRecords = asyncHandler(async (req, res) => {
  const { player, subscription, coach, branch } = req.query;

  let q = attendanceCol;
  if (player) q = query(q, where('player', '==', player));
  if (subscription) q = query(q, where('subscription', '==', subscription));
  if (coach) q = query(q, where('coach', '==', coach));
  if (branch) q = query(q, where('branch', '==', branch));

  const snapshot = await getDocs(q);
  const records = await Promise.all(
    snapshot.docs.map((d) => populateAttendance({ id: d.id, ...d.data() }))
  );

  res.json({ total: records.length, data: records });
});
