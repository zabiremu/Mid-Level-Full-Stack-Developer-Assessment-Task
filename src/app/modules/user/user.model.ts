import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../../interfaces';
import { USER_ROLE, USER_STATUS, UserRole, UserStatus } from '../../constants';
import config from '../../config';

// Extend IUser for Mongoose document methods
export interface IUserDocument extends Omit<IUser, '_id'>, Document {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

// Static methods for User model
export interface IUserModel extends Model<IUserDocument> {
  findByEmail(email: string): Promise<IUserDocument | null>;
  isEmailTaken(email: string, excludeUserId?: string): Promise<boolean>;
}

const userSchema = new Schema<IUserDocument, IUserModel>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      // Basic email validation in schema, more thorough validation in controller
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't include password in queries by default
    },
    role: {
      type: String,
      enum: {
        values: Object.values(USER_ROLE),
        message: 'Role must be ADMIN, MANAGER, or STAFF',
      },
      default: USER_ROLE.STAFF,
    },
    status: {
      type: String,
      enum: {
        values: Object.values(USER_STATUS),
        message: 'Status must be ACTIVE or INACTIVE',
      },
      default: USER_STATUS.ACTIVE,
    },
    invitedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret: Record<string, any>) {
        // Remove sensitive data when converting to JSON
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Note: email index is automatically created by unique: true
// TODO: Consider compound index on (email, status) for filtered queries

// Pre-save middleware to hash password
userSchema.pre('save', async function (next) {
  // Only hash if password is modified (or new document)
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(config.bcryptSaltRounds);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Instance method to compare passwords
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  // Need to explicitly include password since select: false
  const user = await User.findById(this._id).select('+password');
  if (!user || !user.password) return false;
  return bcrypt.compare(candidatePassword, user.password);
};

// Static method to find user by email
userSchema.statics.findByEmail = function (email: string) {
  return this.findOne({ email: email.toLowerCase() });
};

// Static method to check if email is taken
userSchema.statics.isEmailTaken = async function (
  email: string,
  excludeUserId?: string
): Promise<boolean> {
  const user = await this.findOne({
    email: email.toLowerCase(),
    ...(excludeUserId && { _id: { $ne: excludeUserId } }),
  });
  return !!user;
};

const User = mongoose.model<IUserDocument, IUserModel>('User', userSchema);

export default User;
