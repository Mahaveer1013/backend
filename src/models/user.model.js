const { default: mongoose } = require("mongoose");

// User Model
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: Number,
        required: true,
        default: 2,
        enum: [1, 2]
    },
    balance:{
        type: Number,
        required: true,
        default: 100
    }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

module.exports = User;
