import mongoose from 'mongoose';

const connectDB = (uri: string = process.env.MONGO_URI!) => mongoose.connect(uri);

export = connectDB;
