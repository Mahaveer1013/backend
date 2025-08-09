require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const path = require('path');
const bcrypt = require('bcrypt');
const { User, Post } = require("./src/models")
const { authenticate, adminOnly } = require("./src/middleware.js");
const { PORT, SECRET_KEY, MONGODB_URI, NODE_ENV } = require("./src/constants.js");
const docsRouter = require('./src/routes/docs.route.js');
const app = express();
const expressLayouts = require('express-ejs-layouts');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// View engine setup
app.set('views', path.join(__dirname, 'src', 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'base')

// Routes
app.use("/", docsRouter)

// Home page
app.get('/', authenticate, (req, res) => {
    res.render('home', {
        title: "Web Security Demo"
    });
});

app.get('/login', (req, res) => {
    res.render('login', {
        title: "Login | Security Demo"
    });
});

app.get('/signup', (req, res) => {
    res.render('signup', {
        title: "Signup | Security Demo"
    });
});

app.get("/user", authenticate, (req, res) => {
    res.json({
        token: req.cookies.token,
        username: req.cookies.username
    })
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(400).render('login', {
            error: 'Invalid username or password',
            username // Keep the username input pre-filled
        });
    }

    const token = jwt.sign({ id: user._id, role: 1 }, SECRET_KEY, { expiresIn: '1d' });

    res.cookie('token', token, {
        httpOnly: NODE_ENV !== 'dev',
        secure: NODE_ENV !== 'dev',
        maxAge: 24 * 60 * 60 * 1000 // 1 day in ms
    });

    res.cookie('username', username)
    res.cookie('role', 2)

    res.redirect('/');
});

app.post('/signup', async (req, res) => {
    const { username, password, conf_password } = req.body;

    if ( !username || !password || !conf_password) {
        return res.render('signup', {
            error: "All fields are required",
            username // pre-fill form
        });
    }

    if (password !== conf_password) {
        return res.render('signup', {
            error: "Passwords do not match",
            username
        });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
        return res.render('signup', {
            error: "Username already registered",
            username
        });
    }

    // Save new user
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword, role: 1 });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, SECRET_KEY, { expiresIn: '1d' });
    res.cookie('token', token, {
        httpOnly: NODE_ENV !== 'dev',
        secure: NODE_ENV !== 'dev',
        maxAge: 24 * 60 * 60 * 1000
    });

    res.cookie('username', username)
    res.cookie('role', 2)

    res.redirect('/');
});

app.get("/profile", authenticate, (req, res) => {
    res.render("profile", {
        user: req.user,
        title: "User Profile | Security Demo"
    });
})

app.post("/profile/transfer", authenticate, async (req, res) => {
    const { amount, to } = req.body;
    const to_user = await User.findOne({username: to});
    const user = await User.findById(req.user.id);
    if (user.balance < amount) {
        return res.render("profile", {
            user: req.user,
            title: "User Profile | Security Demo",
            error: "Balance Not Enough"
        });
    }
    user.balance -= Number(amount);
    await user.save();
    to_user.balance += Number(amount);
    await to_user.save();
    res.render("profile", {
        user: req.user,
        title: "User Profile | Security Demo"
    });
})

// Logout
app.get('/logout', (req, res) => {
    Object.keys(req.cookies).forEach(cookieName => {
        res.clearCookie(cookieName, { path: '/' });
    });
    res.redirect('/login');
});

// XSS Demo Routes
app.get('/xss', authenticate, async (req, res) => {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.render('xss', {
        user: req.user,
        posts,
        token: req.cookies.token,
        title: "Community Forum | Security Demo"
    });
});

app.post('/xss/posts', authenticate, async (req, res) => {
    const { title, content } = req.body;
    await Post.create({
        title,
        content,
        author: req.user.username
    });
    res.redirect('/xss');
});

app.post('/xss/posts/:id/comments', authenticate, async (req, res) => {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).send('Post not found');

    // Intentionally no sanitization for XSS demo
    post.comments.push({
        user: req.user.username,
        comment: req.body.comment
    });
    await post.save();
    res.redirect('/xss');
});

// CSRF Demo Routes
app.get('/csrf', authenticate, (req, res) => {
    res.render('csrf', {
        user: req.user,
        token: req.cookies.token,
        title: "Online Banking | Security Demo"
    });
});

app.post('/csrf/transfer', authenticate, (req, res) => {
    // Intentionally no CSRF protection for demo
    res.send(`Transferred $${req.body.amount} to ${req.body.to}`);
});

// NoSQL Injection Demo
app.get('/nosql', (req, res) => {
    res.render('nosql', {
        title: "Admin Login | Security Demo"
    });
});

app.post('/nosql/login', async (req, res) => {
    // Intentionally vulnerable to NoSQL injection
    const user = await User.findOne({email: req.body.email, password: req.body.password});
    if (user) {
        res.send(`Logged in as ${user.username}`);
    } else {
        res.send('Login failed');
    }
});

// IDOR Demo
app.get('/idor', authenticate, (req, res) => {
    res.render('idor', {
        user: req.user,
        token: req.cookies.token,
        title: "User Profiles | Security Demo"
    });
});

app.get('/idor/users/:username', authenticate, async (req, res) => {
    // Intentionally no permission checking for demo
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.status(404).send('User not found');

    res.send({
        username: user.username,
        role: user.role,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
    });
});

// Admin Panel (Broken Access Control)
app.get('/admin', authenticate, adminOnly, (req, res) => {
    // Intentionally no admin role check for demo
    res.render('admin', {
        user: req.user,
        token: req.cookies.token,
        title: "Admin Dashboard | Security Demo"
    });
});

// Protected route for testing authentication
app.get('/protected-route', authenticate, (req, res) => {
    res.send(`Welcome ${req.user.username}! This is a protected route.`);
});


mongoose.connect(MONGODB_URI || 'mongodb://localhost:27017/security-demo', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
    .then(() => {
        // Start server
        app.listen(PORT, async () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
