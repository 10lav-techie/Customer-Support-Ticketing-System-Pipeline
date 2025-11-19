const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const Complaint = require('../models/Complaint');

// Configure multer for image upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/') // Make sure this folder exists
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb('Error: Images only!');
        }
    }
});

// Auth middleware
const auth = async (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        if (!authHeader) {
            return res.status(401).json({ message: 'No token provided' });
        }
        const token = authHeader.replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        req.userRole = decoded.role;
        next();
    } catch (error) {
        console.error('Auth error:', error);
        res.status(401).json({ message: 'Please authenticate' });
    }
};

// Get all complaints (admin only)
router.get('/all', auth, async (req, res) => {
    try {
        // Check if user is admin
        if (req.userRole !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Admin only.' });
        }

        const complaints = await Complaint.find().sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        console.error('Error fetching complaints:', error);
        res.status(500).json({ message: 'Error fetching complaints' });
    }
});

// Create complaint with image upload
router.post('/', auth, upload.single('image'), async (req, res) => {
    try {
        const { title, description, location, category } = req.body;

        // Validate required fields
        if (!title || !description || !location || !category) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Validate category
        const validCategories = ['water', 'electricity', 'roads', 'sanitation', 'other'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({ message: 'Invalid category' });
        }

        const complaint = new Complaint({
            title,
            description,
            location,
            category,
            user: req.userId,
            image: req.file ? `/uploads/${req.file.filename}` : null
        });

        await complaint.save();

        // Populate user details before sending response
        await complaint.populate('user', 'fullName email');

        res.status(201).json({
            message: 'Complaint created successfully',
            complaint
        });
    } catch (error) {
        console.error('Create complaint error:', error);
        res.status(500).json({ message: 'Error creating complaint. Please try again.' });
    }
});

// Get all complaints (admin only)
router.get('/all', auth, async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .populate('user', 'fullName email')
            .sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching complaints' });
    }
});

// Get user's complaints
router.get('/my-complaints', auth, async (req, res) => {
    try {
        const complaints = await Complaint.find({ user: req.userId })
            .sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching complaints' });
    }
});

// Update complaint status (admin only)
router.patch('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }
        res.json(complaint);
    } catch (error) {
        res.status(400).json({ message: 'Error updating complaint' });
    }
});

module.exports = router;
