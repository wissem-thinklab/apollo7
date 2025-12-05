// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    balance: { type: Number, default: 10000 }, // Default starting balance
    createdAt: { type: Date, default: Date.now }
});

// Add method to update balance
userSchema.methods.updateBalance = async function(amount) {
    this.balance = amount;
    await this.save();
    return this.balance;
};

// Add static method to find and update balance
userSchema.statics.updateUserBalance = async function(userId, amount) {
    return this.findByIdAndUpdate(
        userId,
        { $set: { balance: amount } },
        { new: true }
    );
};

// Add password hashing middleware
userSchema.pre('save', async function(next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
    next();
});

module.exports = mongoose.model('User', userSchema);