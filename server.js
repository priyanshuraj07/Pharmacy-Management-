console.log("CWD =", process.cwd());
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

console.log("MONGO_URI =", process.env.MONGO_URI);
const express = require("express");
const cors = require("cors");
const stripe = require("stripe")(process.env.SECRET_KEY);

const connectDB = require("./backend/config/db");
const Contact = require("./backend/models/Contact");
const productRoutes = require("./backend/routes/productRoutes");
const userRoutes = require("./backend/routes/userRoutes");
const orderRoutes = require("./backend/routes/orderRoutes");

// Initialize app
const app = express();

// =====================
// Middlewares
// =====================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// =====================
// Database Connection
// =====================
connectDB();

// =====================
// Routes
// =====================

// Test route
app.get("/", (req, res) => {
  res.send("Hey There, Greetings From The Server. Have a Good Day :)");
});

// Products API
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);

// Contact Routes
app.get("/contact", (req, res) => {
  res.json({ message: "This is the contact page" });
});

app.post("/contact", async (req, res) => {
  try {
    const { fullName, email, message, city } = req.body;

    const newContact = new Contact({
      fullName,
      email,
      message,
      city,
    });

    await newContact.save();

    console.log("New contact has been saved");
    res.status(201).json({ message: "Contact saved successfully" });
  } catch (error) {
    console.error("Contact save error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Stripe Payment Route
// Payment Routes
const paymentRoutes = require("./backend/routes/paymentRoutes");
app.use("/api/payment", paymentRoutes);

// =====================
// Production Frontend
// =====================
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "frontend", "build")));

  app.get("*", (req, res) => {
    res.sendFile(
      path.resolve(__dirname, "frontend", "build", "index.html")
    );
  });
}

// =====================
// Server Listen
// =====================
// Custom Error Handling Middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`serve at http://localhost:${PORT}`)
);
