require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const complaintRoutes = require('./routes/complaints');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// Test route for MongoDB connection
app.get('/api/test', async (req, res) => {
    try {
        const dbState = mongoose.connection.readyState;
        const states = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting',
        };
        console.log('MongoDB connection state:', states[dbState]);
        res.json({ 
            status: 'success',
            mongoDBState: states[dbState],
            connected: dbState === 1
        });
    } catch (error) {
        console.error('Test endpoint error:', error);
        res.status(500).json({ 
            status: 'error',
            message: error.message 
        });
    }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);

// MongoDB Connection
// MongoDB Connection
const connectDB = async () => {
    try {
        console.log('Attempting to connect to MongoDB...');
        console.log('MongoDB URI:', process.env.MONGODB_URI);
        
        mongoose.set('debug', true);
        mongoose.connection.on('connecting', () => {
            console.log('Connecting to MongoDB...');
        });
        mongoose.connection.on('connected', () => {
            console.log('Connected to MongoDB!');
        });
        mongoose.connection.on('error', (err) => {
            console.error('MongoDB connection error:', err);
        });

        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 60000,
            socketTimeoutMS: 45000,
            connectTimeoutMS: 60000,
            heartbeatFrequencyMS: 2000,
            retryWrites: true,
            w: 'majority',
            ssl: true,
            authSource: 'admin'
        });
        
        console.log('MongoDB connection successful');
        return true;
    } catch (error) {
        console.error('MongoDB Connection Error:', error.message);
        console.error('Error code:', error.code);
        console.error('Error name:', error.name);
        console.error('Full error:', JSON.stringify(error, null, 2));
        return false;
    }
};

const startServer = async () => {
    const PORT = process.env.PORT || 5001;
    
    // Start the server first
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });

    // Then try to connect to MongoDB
    try {
        await connectDB();
    } catch (error) {
        console.error('Failed to connect to MongoDB:', error.message);
        console.log('Server is running but database connection failed');
    }
};

startServer();
