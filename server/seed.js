import mongoose from 'mongoose';
import dotenv from 'dotenv';
import colors from 'colors';
import User from './models/User.js';
import College from './models/College.js';
import Department from './models/Department.js';
import Class from './models/Class.js';
import Announcement from './models/Announcement.js';

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ur-classe-booking');
    console.log(`MongoDB Connected: ${conn.connection.host}`.cyan.underline);
  } catch (error) {
    console.error(`Error: ${error.message}`.red.underline.bold);
    process.exit(1);
  }
};

const importData = async () => {
  await connectDB();

  try {
    await College.deleteMany();
    await Department.deleteMany();
    await Class.deleteMany();
    await User.deleteMany();
    await Announcement.deleteMany();

    const createdColleges = await College.insertMany([
      { name: 'College of Science and Technology', abbr: 'CST' },
      { name: 'College of Business and Economics', abbr: 'CBE' },
    ]);

    const createdDepartments = await Department.insertMany([
      { name: 'Computer Science', collegeId: createdColleges[0]._id },
      { name: 'Information Technology', collegeId: createdColleges[0]._id },
      { name: 'Business Administration', collegeId: createdColleges[1]._id },
    ]);

    const createdUsers = await User.insertMany([
      {
        name: 'System Administrator',
        email: 'admin@ur.ac.rw',
        password: 'Admin@2024',
        role: 'ADMIN',
        phone: '+250 788 000 001',
      },
      {
        name: 'System Builder',
        email: 'yvesniyonkuru2022@gmail.com',
        password: 'UR-Master-2026',
        role: 'SYSTEM_BUILDER',
      }
    ]);

    console.log('Database provisioned successfully!'.green.inverse);
    process.exit();
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

importData();
