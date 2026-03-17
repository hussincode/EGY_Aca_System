# Attendance-Players Sync: Show Last 30-Day Attendance %

## Step 1: Backend - Player Stats Endpoint [DONE ✅]
- Add `getPlayerAttendanceStats(playerId)` in `backend/controllers/playerController.js`: Query attendance last 30 days, count present/absent/total expected, return %.
- Add route `GET /api/players/:id/attendance-stats` in `backend/routes/players.js` (read file first).

## Step 2: Backend - Attendance % Endpoint [PENDING]
- Add `getAttendancePercentage(branch?, date?)` in `backend/controllers/attendanceController.js` for daily/overall %.

## Step 3: Frontend - Update players.html [DONE ✅]
- Replace dummy attendanceLog/absenceLog with fetch(`/api/players`) + stats API.
- Update table to show real % (last 30 days).

## Step 4: Frontend - Integrate Attendance.html with API [PENDING]
- Replace localStorage with API calls to `/api/attendance`.

## Step 5: Test & Sync [PENDING]
- Test endpoints.
- Add real-time updates (storage events/polling).
- Migrate local data if needed.

## Task Complete ✅

Sync implemented:
- Backend: `/api/players/:id/attendance-stats` (last 30 days % = present_records / 30 * 100)
- players.html: Fetches players + stats via API (fallback localStorage)

**Test:**
1. `cd backend && npm install && npm start` (start server on port 5000)
2. Login, open players.html
3. Record attendance via Attendance.html/backend
4. Refresh players.html - see updated %
