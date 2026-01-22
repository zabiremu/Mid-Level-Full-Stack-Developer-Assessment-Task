import mongoose, { Schema, Document, Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { IInvite } from '../../interfaces';
import { USER_ROLE, INVITE_EXPIRY_HOURS } from '../../constants';

// Extend IInvite for Mongoose document
export interface IInviteDocument extends Omit<IInvite, '_id'>, Document {
  isExpired(): boolean;
  isAccepted(): boolean;
}

// Static methods for Invite model
export interface IInviteModel extends Model<IInviteDocument> {
  findByToken(token: string): Promise<IInviteDocument | null>;
  findValidInvite(token: string): Promise<IInviteDocument | null>;
  generateToken(): string;
}

const inviteSchema = new Schema<IInviteDocument, IInviteModel>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    role: {
      type: String,
      enum: {
        values: Object.values(USER_ROLE),
        message: 'Role must be ADMIN, MANAGER, or STAFF',
      },
      required: [true, 'Role is required'],
    },
    token: {
      type: String,
      required: true,
      unique: true,
      default: () => uuidv4(), // Auto-generate token if not provided
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + INVITE_EXPIRY_HOURS * 60 * 60 * 1000),
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret: Record<string, any>) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Note: token index is automatically created by unique: true
// Index for finding pending invites by email
inviteSchema.index({ email: 1, acceptedAt: 1 });
// TTL index to auto-delete old invites after 7 days
// This keeps the collection clean without manual cleanup
inviteSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

// Instance method to check if invite is expired
inviteSchema.methods.isExpired = function (): boolean {
  return new Date() > this.expiresAt;
};

// Instance method to check if invite has been accepted
inviteSchema.methods.isAccepted = function (): boolean {
  return this.acceptedAt !== null;
};

// Static method to find invite by token
inviteSchema.statics.findByToken = function (token: string) {
  return this.findOne({ token });
};

// Static method to find valid (not expired, not accepted) invite
inviteSchema.statics.findValidInvite = function (token: string) {
  return this.findOne({
    token,
    acceptedAt: null,
    expiresAt: { $gt: new Date() },
  });
};

// Static method to generate unique token
inviteSchema.statics.generateToken = function (): string {
  return uuidv4();
};

const Invite = mongoose.model<IInviteDocument, IInviteModel>('Invite', inviteSchema);

export default Invite;
