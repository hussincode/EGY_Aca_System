# Sports Academy Management Backend

This backend provides a RESTful API for a multi-branch sports academy system.

## ✅ Features
- Authentication (JWT) + role based access (admin, manager, coach, accountant)
- Players management (CRUD, profile, medical + guardian info)
- Staff & coaches management
- Branch management
- Sports/games management
- Subscriptions (auto-expire by date or sessions)
- Attendance tracking (deducts subscription sessions automatically)
- Finance tracking (income/expenses, reports)
- Dashboard endpoints (summary + chart data)

---

## 🧩 Project Structure

```
backend/
  config/
    db.js
  controllers/
    authController.js
    userController.js
    playerController.js
    staffController.js
    branchController.js
    sportController.js
    subscriptionController.js
    attendanceController.js
    financeController.js
    dashboardController.js
  middleware/
    auth.js
    errorHandler.js
    validate.js
  models/
    User.js
    Player.js
    Staff.js
    Branch.js
    Sport.js
    Subscription.js
    Attendance.js
    Finance.js
  routes/
    auth.js
    users.js
    players.js
    staff.js
    branches.js
    sports.js
    subscriptions.js
    attendance.js
    finance.js
    dashboard.js
  utils/
    generateToken.js
    pagination.js
  server.js
  package.json
  .env.example
```

---

## 🚀 Installation

```bash
cd backend
npm install
cp .env.example .env
# then edit .env to set your values
npm run dev
```

---

## 🔐 Environment Variables (.env)

```env
MONGO_URI=mongodb://localhost:27017/sports_academy
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=1d
PORT=5000
CORS_ORIGIN=http://localhost:3000
```

---

## 🔧 Running

- `npm run dev` - run with nodemon
- `npm start` - run in production mode

---

## 📬 Sample API Requests (Postman)

### 1) Register & Login

**Register**
POST `/api/auth/register`
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "Secret123!",
  "role": "admin"
}
```

**Login**
POST `/api/auth/login`
```json
{
  "email": "admin@example.com",
  "password": "Secret123!"
}
```

### 2) Players

**Create player**
POST `/api/players`
Headers: `Authorization: Bearer <token>`
```json
{
  "firstName": "Ahmed",
  "lastName": "Samir",
  "branch": "<branchId>",
  "sports": ["<sportId>"],
  "dateOfBirth": "2010-05-15",
  "medical": { "notes": "No allergies" },
  "guardian": { "name": "Ali", "phone": "01012345678" }
}
```

**List players**
GET `/api/players?page=1&limit=20&search=Ahmed`

### 3) Subscriptions

**Create subscription**
POST `/api/subscriptions`
```json
{
  "player": "<playerId>",
  "branch": "<branchId>",
  "sport": "<sportId>",
  "endDate": "2026-04-30",
  "sessions": 10,
  "price": 3000
}
```

**List subscriptions**
GET `/api/subscriptions?status=active&page=1&limit=20`

### 4) Attendance

**Record attendance**
POST `/api/attendance`
```json
{
  "playerId": "<playerId>",
  "subscriptionId": "<subscriptionId>",
  "coachId": "<staffId>",
  "notes": "Training session 1"
}
```

### 5) Finance

**Record income**
POST `/api/finance`
```json
{
  "type": "income",
  "category": "Subscription",
  "amount": 3000,
  "description": "April subscription",
  "relatedTo": "<subscriptionId>",
  "relatedModel": "Subscription"
}
```

**Get summary**
GET `/api/finance/summary?fromDate=2026-01-01&toDate=2026-12-31`

### 6) Dashboard

**Summary**
GET `/api/dashboard/summary`

**Chart data**
GET `/api/dashboard/chart`

---

## ✅ Notes
- Role-based middleware is applied on each route.
- Subscriptions auto-expire when sessions reach 0 or end date passes.
- Attendance deducts subscription sessions automatically.
- Pagination is supported on list endpoints (players, subscriptions, attendance, finance).

---

If you want, I can also add API documentation (Swagger/OpenAPI) and a seed script to create initial admin user + sample data.