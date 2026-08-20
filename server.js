const dotenv = require('dotenv');
const path = require('path');

// .env file server/ root par hai
dotenv.config({ path: path.join(__dirname, '.env') });

// app.js src folder ke andar hai
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running in development mode on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to connect to database:', error.message);
    process.exit(1); // agar DB connect na ho to server start hi na ho
  });