const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./backend/models/User");
const connectDB = require("./backend/config/db");

dotenv.config();
connectDB();

const createDummyUser = async () => {
    try {
        const userExists = await User.findOne({ email: "user@example.com" });

        if (userExists) {
            console.log("Dummy user already exists");
            process.exit();
        }

        const user = await User.create({
            name: "Test User",
            email: "user@example.com",
            password: "password123",
            isAdmin: false,
        });

        console.log("Dummy User created:");
        console.log("Email: user@example.com");
        console.log("Password: password123");

        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

createDummyUser();
