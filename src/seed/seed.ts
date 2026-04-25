import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from '../modules/user/user.model';
import { ROLES } from '../constants/roles';
import dotenv from 'dotenv';

dotenv.config();

const seedAdmin = async () => {
  try {
    // Connect to DB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/amj_marketplace');
    console.log('Connected to MongoDB for seeding...');

    const adminEmail = 'admin@gmail.com';
    const adminPassword = '123456';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log('Admin already exists. Updating password...');
      existingAdmin.password = await bcrypt.hash(adminPassword, 10);
      existingAdmin.role = ROLES.ADMIN;
      await existingAdmin.save();
    } else {
      console.log('Creating new admin...');
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: 'Super Admin',
        email: adminEmail,
        password: hashedPassword,
        phone: '0000000000',
        role: ROLES.ADMIN,
        isPhoneVerified: true,
        isEmailVerified: true,
        isActive: true,
      });
    }

    console.log('Admin seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
