import asyncHandler from 'express-async-handler';
import { collection, addDoc, getDocs, getDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/db.js';

const financeCol = collection(db, 'finance');

// @desc    Create finance record
// @route   POST /api/finance
// @access  Admin/Accountant
export const createFinance = asyncHandler(async (req, res) => {
  const record = {
    ...req.body,
    createdBy: req.user?.id,
    date: req.body?.date ? new Date(req.body.date).toISOString() : new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const ref = await addDoc(financeCol, record);
  const snap = await getDoc(ref);
  res.status(201).json({ id: snap.id, ...snap.data() });
});

// @desc    Get finance records
// @route   GET /api/finance
// @access  Admin/Accountant
export const getFinanceRecords = asyncHandler(async (req, res) => {
  const { type, category, branch, fromDate, toDate } = req.query;

  const snapshot = await getDocs(financeCol);
  let records = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  if (type) records = records.filter((r) => r.type === type);
  if (category) records = records.filter((r) => r.category === category);
  if (branch) records = records.filter((r) => r.branch === branch);

  if (fromDate) {
    const from = new Date(fromDate);
    records = records.filter((r) => new Date(r.date) >= from);
  }
  if (toDate) {
    const to = new Date(toDate);
    records = records.filter((r) => new Date(r.date) <= to);
  }

  // Sort by date descending by default
  records.sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json({ total: records.length, data: records });
});

// @desc    Get finance summary
// @route   GET /api/finance/summary
// @access  Admin/Accountant
export const getFinanceSummary = asyncHandler(async (req, res) => {
  const { branch, fromDate, toDate } = req.query;

  const snapshot = await getDocs(financeCol);
  let records = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  if (branch) records = records.filter((r) => r.branch === branch);
  if (fromDate) {
    const from = new Date(fromDate);
    records = records.filter((r) => new Date(r.date) >= from);
  }
  if (toDate) {
    const to = new Date(toDate);
    records = records.filter((r) => new Date(r.date) <= to);
  }

  const summary = records.reduce(
    (acc, rec) => {
      if (rec.type === 'income') acc.income += Number(rec.amount) || 0;
      if (rec.type === 'expense') acc.expense += Number(rec.amount) || 0;
      return acc;
    },
    { income: 0, expense: 0 }
  );

  summary.net = summary.income - summary.expense;

  res.json(summary);
});
