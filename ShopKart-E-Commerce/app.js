require('dotenv').config();
const express = require('express');
const http = require('http'); 
const path = require('path');
const cors = require('cors');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const flash = require('connect-flash');
const methodOverride = require('method-override'); 
const { Server } = require('socket.io'); 
const DBCon = require('./app/config/db');
const logger = require('./app/utlis/logger');

// Express App Initialization
const app = express();

// 🟢 1. Create HTTP Server for Socket.io
const server = http.createServer(app);

// 🟢 2. Initialize Socket.io Server
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// 🟢 3. Attach Socket.io Instance to Express App (For Controller Access)
app.set('socketio', io);

// Socket.io Connection Event
io.on('connection', (socket) => {
  logger.info(`⚡ Socket Connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    logger.info(`❌ Socket Disconnected: ${socket.id}`);
  });
});




 
// Database Connection
DBCon();

// View Engine Setup (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Core Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


app.use(methodOverride('_method'));

// Session Configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'secretkey',
  resave: false,
  saveUninitialized: false
}));

// Flash Messages
app.use(flash());
// protect-middlwwire
// const { protect } = require('./app/middlewire/authMiddleware');
// app.use(protect);
const { checkUser } = require('./app/middlewire/authMiddleware');
app.use(checkUser);
// Global Variables for Views

const Cart = require('./app/models/cartModel'); 
const Wishlist = require('./app/models/wishlistModel'); 

app.use(async (req, res, next) => {
  if (req.user && req.user._id) {
    try {
      const wishlist = await Wishlist.findOne({ userId: req.user._id });
      res.locals.wishlistCount = wishlist ? wishlist.products.length : 0;

      const cart = await Cart.findOne({ userId: req.user._id });
      res.locals.cartCount = cart ? cart.items.reduce((acc, item) => acc + item.quantity, 0) : 0;
    } catch (err) {
      res.locals.wishlistCount = 0;
      res.locals.cartCount = 0;
    }
  } else {
    res.locals.wishlistCount = 0;
    res.locals.cartCount = 0;
  }
  next();
});
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error'); 
  res.locals.user = req.user || null;
  next();
});

// Static Files Serving
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Routes Setup
const router = require('./app/routers'); 
app.use('/', router);

// Port Listen
const PORT = process.env.PORT || 3008;

// 🟢 5. Listen using `server.listen` instead of `app.listen`
server.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});