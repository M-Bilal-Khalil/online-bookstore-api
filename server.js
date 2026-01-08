const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

// Middleware to parse JSON
app.use(express.json());

// Custom Logger Middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl} - ${new Date().toLocaleString()}`);
    next();
});

// Routes
const bookRoutes = require("./routes/books");
app.use("/api/books", bookRoutes);

// Invalid Route Handler
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// MongoDB Connection
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected");
        app.listen(process.env.PORT, () =>
            console.log(`Server running on port ${process.env.PORT}`)
        );
    })
    .catch((err) => console.log(err));
