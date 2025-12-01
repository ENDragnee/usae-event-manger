// @/models/Media.ts
import mongoose, { Document, Model, Types } from "mongoose";

export enum MediaType {
  IMAGE = "image",
  PROFILE = "profile",
}

export interface IMedia extends Document {
  _id: Types.ObjectId;
  uploadedBy: Types.ObjectId;
  mediaType: MediaType;
  filename: string;
  path: string;
  createdAt: Date;
}

const MediaSchema = new mongoose.Schema<IMedia>({
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "User",
  },
  mediaType: {
    type: String,
    enum: MediaType,
    default: MediaType.IMAGE,
    required: true,
  },
  filename: {
    type: String,
    required: true,
  },
  path: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Media: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>("Media", MediaSchema);

export default Media;
