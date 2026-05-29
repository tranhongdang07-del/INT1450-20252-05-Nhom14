require('dotenv').config();
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  try {
    const dbUrl = process.env.MONGODB_URI;
    console.log(`Connecting to MongoDB at: ${dbUrl}...`);
    
    const conn = await mongoose.connect(dbUrl, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 3000, // 3 seconds timeout
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.log('⚠️ Local MongoDB connection failed. Starting in-memory MongoDB server for development...');
      try {
        mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();
        
        const conn = await mongoose.connect(mongoUri, {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });
        
        console.log(`✅ In-memory MongoDB connected: ${conn.connection.host}`);
        process.env.MONGODB_URI = mongoUri; // Update URI for other parts of the application
        
        // Auto-seed data
        try {
          const { seedData } = require('../utils/seed');
          console.log('🌱 Starting automatic database seeding...');
          await seedData();
          console.log('🌱 Automatic database seeding completed successfully!');
        } catch (seedError) {
          console.error(`⚠️ Database seeding failed: ${seedError.message}`);
        }
        
        return conn;
      } catch (memError) {
        console.error(`❌ Failed to start in-memory MongoDB: ${memError.message}`);
        process.exit(1);
      }
    } else {
      console.error(`❌ Error connecting to MongoDB: ${error.message}`);
      process.exit(1);
    }
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  if (mongoServer) {
    await mongoServer.stop();
  }
  process.exit(0);
});

module.exports = connectDB;
