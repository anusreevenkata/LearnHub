const express = require('express');
const cors    = require('cors');
const dotenv  = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: '*', credentials: false }));
app.use(express.json());

app.use('/api/auth',        require('./routes/auth'));
app.use('/api/courses',     require('./routes/courses'));
app.use('/api/enroll',      require('./routes/enrollment'));
app.use('/api/payment',     require('./routes/payment'));
app.use('/api/quiz',        require('./routes/quiz'));
app.use('/api/reviews',     require('./routes/reviews'));
app.use('/api/certificate', require('./routes/certificate'));
app.use('/api/admin',       require('./routes/admin'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', time: new Date() }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`🚀 EduVerse server running on port ${PORT}`);
  try {
    const User = require('./models/User');
    const count = await User.countDocuments();
    if (count === 0) {
      console.log('📦 Empty DB — auto-seeding...');
      await require('./autoSeed')();
    } else {
      console.log(`✅ DB has ${count} users — skipping seed`);
    }
  } catch (e) {
    console.error('Auto-seed check error:', e.message);
  }
});
