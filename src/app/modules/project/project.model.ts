import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { IProject } from '../../interfaces';
import { PROJECT_STATUS } from '../../constants';

// Extend IProject for Mongoose document
export interface IProjectDocument extends Omit<IProject, '_id'>, Document {
  softDelete(): Promise<IProjectDocument>;
}

// Static methods for Project model
export interface IProjectModel extends Model<IProjectDocument> {
  findActive(): mongoose.Query<IProjectDocument[], IProjectDocument>;
  findWithDeleted(): mongoose.Query<IProjectDocument[], IProjectDocument>;
}

const projectSchema = new Schema<IProjectDocument, IProjectModel>(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters'],
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: Object.values(PROJECT_STATUS),
        message: 'Status must be ACTIVE, ARCHIVED, or DELETED',
      },
      default: PROJECT_STATUS.ACTIVE,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project must have a creator'],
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

// Indexes
projectSchema.index({ createdBy: 1 });
projectSchema.index({ status: 1, isDeleted: 1 }); // For filtering active projects
// TODO: Add text index on name and description for search functionality
// projectSchema.index({ name: 'text', description: 'text' });

// Instance method for soft delete
projectSchema.methods.softDelete = async function (): Promise<IProjectDocument> {
  this.isDeleted = true;
  this.status = PROJECT_STATUS.DELETED;
  return this.save();
};

// Static method to find only non-deleted projects
projectSchema.statics.findActive = function () {
  return this.find({ isDeleted: false });
};

// Static method to include deleted projects (for admin viewing)
projectSchema.statics.findWithDeleted = function () {
  return this.find({});
};

// Pre-find middleware to exclude deleted projects by default
// This automatically filters out soft-deleted projects from regular queries
// Use findWithDeleted() to include them
projectSchema.pre('find', function () {
  // Check if we want to include deleted (set via query options)
  const includeDeleted = (this as any).getOptions().includeDeleted;
  if (!includeDeleted) {
    this.where({ isDeleted: false });
  }
});

projectSchema.pre('findOne', function () {
  const includeDeleted = (this as any).getOptions().includeDeleted;
  if (!includeDeleted) {
    this.where({ isDeleted: false });
  }
});

const Project = mongoose.model<IProjectDocument, IProjectModel>('Project', projectSchema);

export default Project;
