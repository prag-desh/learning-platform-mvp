// Import required packages
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Initialize Express app
const app = express();

// Middleware
app.use(cors()); // Allow frontend to connect
app.use(express.json()); // Parse JSON data from requests

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('✅ Connected to MongoDB Atlas'))
.catch((err) => console.error('❌ MongoDB connection error:', err));

// Define Submission Schema (structure of data)
const submissionSchema = new mongoose.Schema({
    studentName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    submissionType: {
        type: String,
        enum: ['github', 'code'],
        required: true
    },
    content: {
        type: String,
        required: true
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
});

// Create Submission Model
const Submission = mongoose.model('Submission', submissionSchema);

// Routes
// Test route - check if server is working
app.get('/', (req, res) => {
    res.json({ message: 'Learning Platform API is running!' });
});

// Get lab details
app.get('/api/lab', (req, res) => {
    const labData = {
        id: 1,
        title: 'Build a Simple Calculator',
        description: 'Create a basic calculator that can perform addition, subtraction, multiplication, and division.',
        instructions: [
            'Create a calculator with a clean user interface',
            'Implement four basic operations: +, -, ×, ÷',
            'Add input validation (prevent division by zero)',
            'Make it responsive for mobile devices',
            'Test all operations before submitting'
        ],
        requirements: [
            'HTML, CSS, and JavaScript',
            'Should work in any modern browser',
            'Must handle edge cases (like division by zero)',
            'Clean and readable code with comments'
        ]
    };
    res.json(labData);
});

// Submit lab work
app.post('/api/submit', async (req, res) => {
    try {
        const { studentName, email, submissionType, content } = req.body;

        // Validation
        if (!studentName || !email || !submissionType || !content) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Create new submission
        const newSubmission = new Submission({
            studentName,
            email,
            submissionType,
            content
        });

        // Save to database
        await newSubmission.save();

        // Send success response
        res.status(201).json({
            success: true,
            message: 'Submission saved successfully!',
            submissionId: newSubmission._id
        });

    } catch (error) {
        console.error('Error saving submission:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again.'
        });
    }
});

// Get all submissions (optional - for checking your database)
app.get('/api/submissions', async (req, res) => {
    try {
        const submissions = await Submission.find().sort({ submittedAt: -1 });
        res.json({
            success: true,
            count: submissions.length,
            submissions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching submissions'
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
