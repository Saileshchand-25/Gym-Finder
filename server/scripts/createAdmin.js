const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

// Admin credentials
const ADMIN_CREDENTIALS = {
    name: 'Sailesh Chand',
    email: 'sailesh@gymfinder.com',
    password: 'sailesh12345',  // CHANGE THIS PASSWORD!  
    role: 'admin'
};

const createAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/gymfinder');
        console.log('MongoDB Connected');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: ADMIN_CREDENTIALS.email });

        if (existingAdmin) {
            console.log(' Admin user already exists with email:', ADMIN_CREDENTIALS.email);
            process.exit(0);
        }

        // Create admin user
        const admin = await User.create(ADMIN_CREDENTIALS);

        console.log(' Admin user created successfully!');
        console.log(' Email:', ADMIN_CREDENTIALS.email);
        console.log(' Password:', ADMIN_CREDENTIALS.password);
        console.log('\n⚠️  IMPORTANT: Change the password after first login!');

        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error.message);
        process.exit(1);
    }
};

createAdmin();
