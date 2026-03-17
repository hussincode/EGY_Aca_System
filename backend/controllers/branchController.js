import asyncHandler from 'express-async-handler';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../config/db.js';

const branchesCol = collection(db, 'branches');

// @desc    Create branch
// @route   POST /api/branches
// @access  Admin
export const createBranch = asyncHandler(async (req, res) => {
  const { name, address, contactNumber, active } = req.body;

  const ref = await addDoc(branchesCol, {
    name,
    address,
    contactNumber,
    active: typeof active === 'boolean' ? active : true,
    createdAt: new Date().toISOString(),
  });

  const snapshot = await getDoc(ref);
  res.status(201).json({ id: snapshot.id, ...snapshot.data() });
});

// @desc    Get branches
// @route   GET /api/branches
// @access  Admin/Manager
export const getBranches = asyncHandler(async (req, res) => {
  const { search, active } = req.query;

  let q = branchesCol;
  if (typeof active !== 'undefined') {
    q = query(q, where('active', '==', active === 'true'));
  }

  const snapshot = await getDocs(q);
  let branches = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  if (search) {
    const searchLower = search.toLowerCase();
    branches = branches.filter((b) => (b.name || '').toLowerCase().includes(searchLower));
  }

  res.json({ total: branches.length, data: branches });
});

// @desc    Get branch by ID
// @route   GET /api/branches/:id
// @access  Admin/Manager
export const getBranchById = asyncHandler(async (req, res) => {
  const branchDoc = await getDoc(doc(db, 'branches', req.params.id));
  if (!branchDoc.exists()) {
    res.status(404);
    throw new Error('Branch not found');
  }

  res.json({ id: branchDoc.id, ...branchDoc.data() });
});

// @desc    Update branch
// @route   PUT /api/branches/:id
// @access  Admin
export const updateBranch = asyncHandler(async (req, res) => {
  const branchRef = doc(db, 'branches', req.params.id);
  const branchDoc = await getDoc(branchRef);
  if (!branchDoc.exists()) {
    res.status(404);
    throw new Error('Branch not found');
  }

  await updateDoc(branchRef, {
    ...req.body,
  });

  const updated = await getDoc(branchRef);
  res.json({ id: updated.id, ...updated.data() });
});

// @desc    Delete branch
// @route   DELETE /api/branches/:id
// @access  Admin
export const deleteBranch = asyncHandler(async (req, res) => {
  const branchRef = doc(db, 'branches', req.params.id);
  const branchDoc = await getDoc(branchRef);
  if (!branchDoc.exists()) {
    res.status(404);
    throw new Error('Branch not found');
  }

  await deleteDoc(branchRef);
  res.json({ message: 'Branch deleted' });
});
