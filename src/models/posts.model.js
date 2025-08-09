const { default: mongoose } = require("mongoose");

// Post Model (for XSS demo)
const Post = mongoose.model('Post', new mongoose.Schema({
    title: String,
    content: String,
    comments: [{
        user: String,
        comment: String,
        createdAt: { type: Date, default: Date.now }
    }],
    author: String,
    createdAt: { type: Date, default: Date.now }
}));

module.exports = Post;
