import asyncHandler from 'express-async-handler';
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '../config/db.js';

const playersCol = collection(db, 'players');

// @desc    Create player
// @route   POST /api/players
// @access  Admin/Manager
export const addPlayer = asyncHandler(async (req, res) => {
  const playerData = {
    ...req.body,
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(playersCol, playerData);
  res.status(201).json({ id: docRef.id, ...playerData });
});

// @desc    Get players
// @route   GET /api/players
// @access  Admin/Manager/Coach
export const getPlayers = asyncHandler(async (req, res) => {
  const { search, sport } = req.query;

  const snapshot = await getDocs(playersCol);
  let players = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  if (sport) {
    players = players.filter((p) => p.sport === sport);
  }
  if (search) {
    const searchLower = search.toLowerCase();
    players = players.filter((p) => (p.name || '').toLowerCase().includes(searchLower));
  }

  res.json(players);
});

// @desc    Get player by ID
// @route   GET /api/players/:id
// @access  Admin/Manager/Coach
export const getPlayerById = asyncHandler(async (req, res) => {
  const docRef = doc(db, 'players', req.params.id);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    res.status(404);
    throw new Error('Player not found');
  }

  res.json({ id: snapshot.id, ...snapshot.data() });
});

// @desc    Update player
// @route   PUT /api/players/:id
// @access  Admin/Manager
export const updatePlayer = asyncHandler(async (req, res) => {
  const docRef = doc(db, 'players', req.params.id);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    res.status(404);
    throw new Error('Player not found');
  }

  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([, value]) => value !== undefined)
  );

  if (Object.keys(updates).length > 0) {
    updates.updatedAt = new Date().toISOString();
    await updateDoc(docRef, updates);
  }

  const updated = await getDoc(docRef);
  res.json({ id: updated.id, ...updated.data() });
});

// @desc    Delete player
// @route   DELETE /api/players/:id
// @access  Admin/Manager
export const deletePlayer = asyncHandler(async (req, res) => {
  const docRef = doc(db, 'players', req.params.id);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    res.status(404);
    throw new Error('Player not found');
  }

  await deleteDoc(docRef);
  res.json({ message: 'Player deleted' });
});

// @desc    Get player attendance stats (last 30 days)
// @route   GET /api/players/:id/attendance-stats
// @access  Admin/Manager/Coach
export const getPlayerAttendanceStats = asyncHandler(async (req, res) => {
  const { id: playerId } = req.params;
  const attendanceCol = collection(db, 'attendance');

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const q = query(attendanceCol, where('player', '==', playerId), where('attendedAt', '>=', thirtyDaysAgo));

  const snapshot = await getDocs(q);
  const presentCount = snapshot.docs.length;
  const expectedDays = 30;
  const attendancePercent = Math.round((presentCount / expectedDays) * 100);

  res.json({
    playerId,
    period: 'last 30 days',
    present: presentCount,
    expected: expectedDays,
    percent: attendancePercent,
    absent: expectedDays - presentCount
  });
});

