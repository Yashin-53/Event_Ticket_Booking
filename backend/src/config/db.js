const mongoose = require('mongoose');

const connectDB = (uri = process.env.MONGO_URI) => mongoose.connect(uri);

module.exports = connectDB;
