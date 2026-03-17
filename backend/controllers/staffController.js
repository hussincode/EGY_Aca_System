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

const staffCol = collection(db, 'staff');

const populateStaff = async (staff) => {
  const branchDoc = staff.branch ? await getDoc(doc(db, 'branches', staff.branch)) : null;
  const sportsDocs = Array.isArray(staff.sports)
    ? await Promise.all(staff.sports.map((s) => getDoc(doc(db, 'sports', s))))
    : [];

  return {
    ...staff,
    branch: branchDoc?.exists() ? { id: branchDoc.id, ...branchDoc.data() } : null,
    sports: sportsDocs
      .filter((d) => d?.exists())
      .map((d) => ({ id: d.id, ...d.data() })),
  };
};

// @desc    Create staff member
// @route   POST /api/staff
// @access  Admin/Manager
export const createStaff = asyncHandler(async (req, res) => {
  const ref = await addDoc(staffCol, {
    ...req.body,
    createdAt: new Date().toISOString(),
  });
  const snap = await getDoc(ref);
  res.status(201).json({ id: snap.id, ...snap.data() });
});

// @desc    Get staff members
// @route   GET /api/staff
// @access  Admin/Manager
export const getStaff = asyncHandler(async (req, res) => {
  const { search, branch, role, active } = req.query;

  const snapshot = await getDocs(staffCol);
  let staff = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  if (typeof active !== 'undefined') {
    staff = staff.filter((s) => String(s.active) === String(active));
  }
  if (branch) staff = staff.filter((s) => s.branch === branch);
  if (role) staff = staff.filter((s) => s.role === role);

  if (search) {
    const searchLower = search.toLowerCase();
    staff = staff.filter(
      (s) =>
        (s.firstName || '').toLowerCase().includes(searchLower) ||
        (s.lastName || '').toLowerCase().includes(searchLower) ||
        (s.email || '').toLowerCase().includes(searchLower)
    );
  }

  const populated = await Promise.all(staff.map(populateStaff));

  res.json({ total: populated.length, data: populated });
});

// @desc    Get staff by ID
// @route   GET /api/staff/:id
// @access  Admin/Manager
export const getStaffById = asyncHandler(async (req, res) => {
  const staffDoc = await getDoc(doc(db, 'staff', req.params.id));
  if (!staffDoc.exists()) {
    res.status(404);
    throw new Error('Staff member not found');
  }

  const populated = await populateStaff({ id: staffDoc.id, ...staffDoc.data() });
  res.json(populated);
});

// @desc    Update staff
// @route   PUT /api/staff/:id
// @access  Admin/Manager
export const updateStaff = asyncHandler(async (req, res) => {
  const staffRef = doc(db, 'staff', req.params.id);
  const staffDoc = await getDoc(staffRef);
  if (!staffDoc.exists()) {
    res.status(404);
    throw new Error('Staff member not found');
  }

  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([, value]) => value !== undefined)
  );
  if (Object.keys(updates).length > 0) {
    updates.updatedAt = new Date().toISOString();
    await updateDoc(staffRef, updates);
  }

  const updated = await getDoc(staffRef);
  const populated = await populateStaff({ id: updated.id, ...updated.data() });
  res.json(populated);
});

// @desc    Delete staff member
// @route   DELETE /api/staff/:id
// @access  Admin/Manager
export const deleteStaff = asyncHandler(async (req, res) => {
  const staffRef = doc(db, 'staff', req.params.id);
  const staffDoc = await getDoc(staffRef);
  if (!staffDoc.exists()) {
    res.status(404);
    throw new Error('Staff member not found');
  }

  await deleteDoc(staffRef);
  res.json({ message: 'Staff member deleted' });
});
