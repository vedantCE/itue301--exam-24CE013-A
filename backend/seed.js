// Seed script: creates at least 3 hubs (one with isOperational:false)
// and two demo accounts (a customer + an agent). Run with: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const mongoose = require('mongoose');

async function seed() {
  await connectDB();

  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Surat Depot', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Rajkot Overflow Depot', city: 'Rajkot', pincode: '360001', isOperational: false },
  ]);
  console.log('[SEED] Hubs seeded (1 non-operational).');

  // Demo customer
  const existingCustomer = await Customer.findOne({ email: 'customer@swiftparcel.com' });
  if (!existingCustomer) {
    await Customer.create({
      name: 'Demo Customer',
      email: 'customer@swiftparcel.com',
      password: await bcrypt.hash('password123', 10),
      phone: '9000000001',
      role: 'customer',
    });
    console.log('[SEED] Customer created: customer@swiftparcel.com / password123');
  }

  // Demo agent (role set directly here; register API always forces customer)
  const existingAgent = await Customer.findOne({ email: 'agent@swiftparcel.com' });
  if (!existingAgent) {
    await Customer.create({
      name: 'Demo Agent',
      email: 'agent@swiftparcel.com',
      password: await bcrypt.hash('password123', 10),
      phone: '9000000002',
      role: 'agent',
    });
    console.log('[SEED] Agent created: agent@swiftparcel.com / password123');
  }

  console.log('[SEED] Done.');
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[SEED] Error:', err.message);
  process.exit(1);
});
