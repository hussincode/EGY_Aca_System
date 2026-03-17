import connectDB from './config/db.js';

(async () => {
  try {
    await connectDB();
    console.log('✅ Test connection succeeded');
    process.exit(0);
  } catch (e) {
    process.exit(1);
  }
})();
