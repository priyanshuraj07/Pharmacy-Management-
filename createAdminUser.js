const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./backend/models/User");
const connectDB = require("./backend/config/db");

dotenv.config();
connectDB();

const createAdminUser = async () => {
    try {
        const userExists = await User.findOne({ email: "admin@example.com" });

        if (userExists) {
            console.log("Admin user already exists. Updating role...");
            userExists.isAdmin = true;
            userExists.role = "admin";
            await userExists.save();
            console.log("Admin user role updated to 'admin'.");
            process.exit();
        }

        const user = await User.create({
            name: "Admin User",
            email: "admin@example.com",
            password: "password123",
            isAdmin: true,
            role: "admin",
        });

        console.log("Admin User created:");
        console.log("Email: admin@example.com");
        console.log("Password: password123");

        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

createAdminUser();
