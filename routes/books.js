const express = require("express");
const router = express.Router();
const Book = require("../models/Book");

// ➤ GET all books (Search + Pagination)
router.get("/", async (req, res) => {
    try {
        const { author, genre, page = 1, limit = 5 } = req.query;

        let filter = {};
        if (author) filter.author = author;
        if (genre) filter.genre = genre;

        const books = await Book.find(filter)
            .limit(limit * 1)
            .skip((page - 1) * limit);

        res.status(200).json(books);
    } catch (err) {
        res.status(500).json({ error: err.message });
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
