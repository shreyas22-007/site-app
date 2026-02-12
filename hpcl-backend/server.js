const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const ip = require('ip');

const app = express();
const PORT = 3000;

// Enable CORS
app.use(cors());
app.use(express.json());

// Serve static files from 'public' (Web Portal) and 'uploads' (Images)
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // Generate unique filename: HPCL-timestamp.jpg
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'HPCL-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Database file
const DB_FILE = 'db.json';

// Helper to read DB
const readDB = () => {
    if (!fs.existsSync(DB_FILE)) return [];
    const data = fs.readFileSync(DB_FILE);
    return JSON.parse(data);
};

// Helper to write DB
const writeDB = (data) => {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// API: Get all submissions
app.get('/api/submissions', (req, res) => {
    const submissions = readDB();
    // Return latest first
    res.json(submissions.reverse());
});

// API: Submit form data + photo
app.post('/api/submit', upload.single('photo'), (req, res) => {
    try {
        const { projectNumber, yearMonth, includeGPS, latitude, longitude, address } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: 'No photo uploaded' });
        }

        const newSubmission = {
            id: 'HPCL-' + Date.now(),
            projectNumber,
            yearMonth,
            photoUri: '/uploads/' + file.filename, // Relative path for frontend
            includeGPS: includeGPS === 'true',
            latitude,
            longitude,
            address,
            timestamp: new Date().toISOString()
        };

        const db = readDB();
        db.push(newSubmission);
        writeDB(db);

        console.log('Received submission:', newSubmission.id);
        res.status(201).json(newSubmission);

    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Network Address: http://${ip.address()}:${PORT}`);
    console.log(`Web Portal: http://localhost:${PORT}`);
});
