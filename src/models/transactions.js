const { default: mongoose } = require("mongoose");

// Transaction Model
const TransactionSchema = new mongoose.Schema({
    from: {
        type: String,
        required: true,
    },
    to: {
        type: String,
        required: true,
    },
    amount:{
        type: Number,
        required: true
    }
}, { timestamps: true });

const Transaction = mongoose.model('Transaction', userSchema);

module.exports = Transaction;
