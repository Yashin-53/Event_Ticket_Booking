import mongoose, { Schema } from 'mongoose';
import { USER_ROLES, UserFields } from './types';

const userSchema = new Schema<UserFields>(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is invalid'],
    },
    password: { type: String, required: [true, 'Password is required'], minlength: [6, 'Password must be at least 6 characters'] },
    role: { type: String, enum: USER_ROLES, default: 'user' },
  },
  { timestamps: true }
);

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete (ret as Partial<typeof ret>).password;
    delete (ret as Partial<typeof ret>).__v;
    return ret;
  },
});

const User = mongoose.model<UserFields>('User', userSchema);

export = User;
