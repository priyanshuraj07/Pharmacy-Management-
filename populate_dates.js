const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const connectDB = require("./backend/config/db");
const Product = require("./backend/models/Product");

const run = async () => {
    try {
        await connectDB();

        const products = await Product.find({});

        // Set some specific scenarios
        const updates = [
            { title: "Expired Product", expiryDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5) }, // 5 days ago
            { title: "Expiring Tomorrow", expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 1) },
            { title: "Expiring Next Week", expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7) },
            { title: "Safe Product", expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365) }, // 1 year
        ];

        console.log(`Initial Products Found: ${products.length}`);

        // Update first few products to be the specific scenarios if they exist, else just update random ones
        for (let i = 0; i < products.length; i++) {
            let p = products[i];
            let scenario = updates[i % updates.length];

            p.expiryDate = scenario.expiryDate;
            // Optionally update title to verify visually easily (but maybe user doesn't want that? I'll stick to dates)
            // p.title = p.title + " (" + scenario.title + ")"; 

            await p.save();
            console.log(`Updated ${p.title} to expire on ${p.expiryDate.toISOString().split("T")[0]} (${scenario.title})`);
        }

        // Force one specifically to be expired for sure if we didn't loop enough
        if (products.length > 0) {
            products[0].expiryDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 10);
            products[0].countInStock = 5; // Also make it low stock
            await products[0].save();
            console.log(`FORCED: ${products[0].title} set to EXPIRED (-10 days) and Low Stock (5).`);
        }

        process.exit();
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
};

run();
