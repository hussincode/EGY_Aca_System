// shared_finance.js - Central finance utilities for real-time sync across pages
// Usage: Include <script src="shared_finance.js"> in financial pages

let finances = JSON.parse(localStorage.getItem('finances')) || [];

// Add financial record and notify other tabs
function addFinance(type, amount, category, relatedTo, description = '', date = new Date().toISOString().split('T')[0]) {
  const record = { type, category, relatedTo, amount: Number(amount), date, description };
  finances.push(record);
  localStorage.setItem('finances', JSON.stringify(finances));
  
  // Dispatch custom event for other tabs/pages
  window.dispatchEvent(new CustomEvent('financesUpdated', { detail: record }));
  console.log(`Added ${type}: ${amount} ${category} for ${relatedTo}`);
  return record;
}

// Update summary totals (income/expense/balance)
function updateSummary() {
  const income = finances.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
  const expense = finances.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
  const balance = income - expense;

  const incomeEl = document.getElementById('totalIncome');
  const revenueEl = document.getElementById('totalRevenue');
  const expensesEl = document.getElementById('totalExpenses');
  const balanceEl = document.getElementById('balance');
  const netBalanceEl = document.getElementById('netBalance');

  if (incomeEl) incomeEl.textContent = income.toLocaleString();
  if (revenueEl) revenueEl.textContent = income.toLocaleString();
  if (expensesEl) expensesEl.textContent = expense.toLocaleString();
  if (balanceEl) balanceEl.textContent = balance.toLocaleString();
  if (netBalanceEl) netBalanceEl.textContent = balance.toLocaleString();

  return { income, expense, balance };
}

// Refresh dashboard charts/cards if on dashboard page
function refreshDashboard() {
  if (window.location.pathname.includes('indx.html')) {
    if (typeof updateDashboard === 'function') updateDashboard();
  }
  updateSummary();
}

// Global event listeners for real-time sync
window.addEventListener('storage', (e) => {
  if (e.key === 'finances') {
    finances = JSON.parse(e.newValue) || [];
    updateSummary();
    refreshDashboard();
  }
});

window.addEventListener('financesUpdated', (e) => {
  finances = JSON.parse(localStorage.getItem('finances')) || [];
  updateSummary();
  refreshDashboard();
});

// Replace entire finances array (useful for syncing from other pages)
function setFinances(newFinances) {
  finances = Array.isArray(newFinances) ? [...newFinances] : [];
  localStorage.setItem('finances', JSON.stringify(finances));
  updateSummary();
  refreshDashboard();
}

// Export functions
window.sharedFinance = {
  addFinance,
  updateSummary,
  refreshDashboard,
  setFinances,
  getFinances: () => [...finances]
};

// Auto-init on load
document.addEventListener('DOMContentLoaded', () => {
  updateSummary();
});

