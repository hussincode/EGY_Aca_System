import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/db.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, token missing');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userDoc = await getDoc(doc(db, 'users', decoded.id));

    if (!userDoc.exists()) {
      res.status(401);
      throw new Error('Not authorized, user not found');
    }

    req.user = { id: userDoc.id, ...userDoc.data() };
    delete req.user.password;

    next();
  } catch (error) {
    res.status(401);
    throw new Error('Not authorized, token failed');
  }
});

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      throw new Error('Forbidden: insufficient permissions');
    }
    next();
  };
};
