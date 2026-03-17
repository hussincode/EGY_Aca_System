import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/generateToken.js';
import { collection, query, where, getDocs, addDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../config/db.js';

const usersCol = collection(db, 'users');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public (but typically protected to admins)
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, branch } = req.body;

  const q = query(usersCol, where('email', '==', email));
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    res.status(400);
    throw new Error('Email already in use');
  }

  const hashed = await bcrypt.hash(password, 10);
  const userData = {
    name,
    email,
    password: hashed,
    role: role || 'manager',
    branch,
    active: true,
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(usersCol, userData);

  res.status(201).json({
    id: docRef.id,
    name,
    email,
    role: userData.role,
    branch,
    token: generateToken(docRef.id),
  });
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const q = query(usersCol, where('email', '==', email));
  const snapshot = await getDocs(q);
  if (snapshot.empty) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  const userDoc = snapshot.docs[0];
  const user = { id: userDoc.id, ...userDoc.data() };

  const isMatch = await bcrypt.compare(password, user.password || '');
  if (!isMatch) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    branch: user.branch,
    token: generateToken(user.id),
  });
});

// @desc    Get current user (profile)
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  const userDoc = await getDoc(doc(db, 'users', req.user.id));
  if (!userDoc.exists()) {
    res.status(404);
    throw new Error('User not found');
  }

  const user = { id: userDoc.id, ...userDoc.data() };
  delete user.password;
  res.json(user);
});
