const express = require("express");
const router = express.Router();
const Book = require("../models/Book");

// ➤ GET all books (Search + Pagination)
// GET all books with SEARCH + PAGINATION
router.get("/", async (req, res) => {
    try {
        // 1️⃣ Extract query parameters
        const { author, genre, page = 1, limit = 5 } = req.query;

        // 2️⃣ Build dynamic filter object
        let filter = {};

        if (author) {
            filter.author = { $regex: author, $options: "i" }; // case-insensitive
        }

        if (genre) {
            filter.genre = { $regex: genre, $options: "i" };
        }

        // 3️⃣ Pagination logic
        const pageNumber = parseInt(page);
        const limitNumber = parseInt(limit);
        const skip = (pageNumber - 1) * limitNumber;

        // 4️⃣ Fetch books
        const books = await Book.find(filter)
            .skip(skip)
            .limit(limitNumber);

        // 5️⃣ Total count (for frontend / info)
        const totalBooks = await Book.countDocuments(filter);

        // 6️⃣ Response
        res.status(200).json({
            totalBooks,
            currentPage: pageNumber,
            totalPages: Math.ceil(totalBooks / limitNumber),
            books
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ➤ GET single book by ID
router.get("/:id", async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book)
            return res.status(404).json({ message: "Book not found" });

        res.status(200).json(book);
    } catch (err) {
        res.status(400).json({ error: "Invalid ID" });
    }
});

// ➤ POST add new book
router.post("/", async (req, res) => {
    if (!req.body) {
        return res.status(400).json({ message: "Request body is missing" });
    }

    const { title, author, price } = req.body;

    if (!title || !author || !price) {
        return res.status(400).json({ message: "Required fields missing" });
    }

    try {
        const newBook = new Book(req.body);
        await newBook.save();
        res.status(201).json(newBook);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});


// ➤ PUT update book
router.put("/:id", async (req, res) => {
    try {
        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updatedBook)
            return res.status(404).json({ message: "Book not found" });

        res.status(200).json(updatedBook);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ➤ DELETE book
router.delete("/:id", async (req, res) => {
    try {
        const deletedBook = await Book.findByIdAndDelete(req.params.id);

        if (!deletedBook)
            return res.status(404).json({ message: "Book not found" });

        res.status(200).json({ message: "Book deleted successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;
