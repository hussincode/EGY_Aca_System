import asyncHandler from 'express-async-handler';
import { collection, addDoc, getDocs, doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/db.js';

const sportsCol = collection(db, 'sports');

// @desc    Create sport
// @route   POST /api/sports
// @access  Admin
export const createSport = asyncHandler(async (req, res) => {
  const { name, description, active } = req.body;

  const ref = await addDoc(sportsCol, {
    name,
    description,
    active: typeof active === 'boolean' ? active : true,
    createdAt: new Date().toISOString(),
  });

  const snapshot = await getDoc(ref);
  res.status(201).json({ id: snapshot.id, ...snapshot.data() });
});

// @desc    Get sports
// @route   GET /api/sports
// @access  Admin/Manager/Coach
export const getSports = asyncHandler(async (req, res) => {
  const { search, active } = req.query;

  const snapshot = await getDocs(sportsCol);
  let sports = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  if (typeof active !== 'undefined') {
    sports = sports.filter((s) => String(s.active) === String(active));
  }

  if (search) {
    const searchLower = search.toLowerCase();
    sports = sports.filter((s) => (s.name || '').toLowerCase().includes(searchLower));
  }

  res.json({ total: sports.length, data: sports });
});

// @desc    Get sport by ID
// @route   GET /api/sports/:id
// @access  Admin/Manager/Coach
export const getSportById = asyncHandler(async (req, res) => {
  const sportDoc = await getDoc(doc(db, 'sports', req.params.id));
  if (!sportDoc.exists()) {
    res.status(404);
    throw new Error('Sport not found');
  }

  res.json({ id: sportDoc.id, ...sportDoc.data() });
});

// @desc    Update sport
// @route   PUT /api/sports/:id
// @access  Admin
export const updateSport = asyncHandler(async (req, res) => {
  const sportRef = doc(db, 'sports', req.params.id);
  const sportDoc = await getDoc(sportRef);
  if (!sportDoc.exists()) {
    res.status(404);
    throw new Error('Sport not found');
  }

  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([, value]) => value !== undefined)
  );
  if (Object.keys(updates).length > 0) {
    updates.updatedAt = new Date().toISOString();
    await updateDoc(sportRef, updates);
  }

  const updated = await getDoc(sportRef);
  res.json({ id: updated.id, ...updated.data() });
});

// @desc    Delete sport
// @route   DELETE /api/sports/:id
// @access  Admin
export const deleteSport = asyncHandler(async (req, res) => {
  const sportRef = doc(db, 'sports', req.params.id);
  const sportDoc = await getDoc(sportRef);
  if (!sportDoc.exists()) {
    res.status(404);
    throw new Error('Sport not found');
  }

  await deleteDoc(sportRef);
  res.json({ message: 'Sport deleted' });
});
