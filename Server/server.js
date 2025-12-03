const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:4200", // Your Angular app's URL
    methods: ["GET", "POST", "PATCH"]
  }
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// =================================================================
// == THE FIX: The function definition was missing. Add it back. ==
// =================================================================
// This block defines the connectDB function.
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected...');
    } catch (err) {
        console.error('MongoDB Connection Error:', err.message);
        process.exit(1); // Exit process with failure
    }
};

// Now that the function is defined above, this call will work.
connectDB();
// =================================================================

// Middleware to make `io` instance available to controllers
app.use((req, res, next) => {
  req.io = io;
  next();
});

// --- API Routes ---
app.use('/api/auth', require('./routes/auth'));
app.use('/api/cases', require('./routes/cases'));
app.use('/api/facilities', require('./routes/facilities'));
app.use('/api/user', require('./routes/user')); 


// --- Socket.IO Connection Logic ---
io.on('connection', (socket) => {
  console.log('A user connected with socket ID:', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`Server started on port ${PORT}`));