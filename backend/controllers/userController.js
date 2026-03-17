import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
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

const usersCol = collection(db, 'users');

// @desc    Get users
// @route   GET /api/users
// @access  Admin
export const getUsers = asyncHandler(async (req, res) => {
  const { search } = req.query;

  const snapshot = await getDocs(usersCol);
  let users = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  if (search) {
    const searchLower = search.toLowerCase();
    users = users.filter((u) =>
      (u.name || '').toLowerCase().includes(searchLower) ||
      (u.email || '').toLowerCase().includes(searchLower)
    );
  }

  users = users.map((u) => {
    const { password, ...rest } = u;
    return rest;
  });

  res.json({ total: users.length, data: users });
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Admin
export const getUserById = asyncHandler(async (req, res) => {
  const userDoc = await getDoc(doc(db, 'users', req.params.id));
  if (!userDoc.exists()) {
    res.status(404);
    throw new Error('User not found');
  }

  const { password, ...user } = userDoc.data();
  res.json({ id: userDoc.id, ...user });
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Admin
export const updateUser = asyncHandler(async (req, res) => {
  const userRef = doc(db, 'users', req.params.id);
  const userDoc = await getDoc(userRef);
  if (!userDoc.exists()) {
    res.status(404);
    throw new Error('User not found');
  }

  const updates = { ...req.body };
  if (updates.password) {
    updates.password = await bcrypt.hash(updates.password, 10);
  }

  await updateDoc(userRef, updates);
  const updated = await getDoc(userRef);
  const { password, ...user } = updated.data();
  res.json({ id: updated.id, ...user });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Admin
export const deleteUser = asyncHandler(async (req, res) => {
  const userRef = doc(db, 'users', req.params.id);
  const userDoc = await getDoc(userRef);
  if (!userDoc.exists()) {
    res.status(404);
    throw new Error('User not found');
  }

  await deleteDoc(userRef);
  res.json({ message: 'User deleted' });
});
