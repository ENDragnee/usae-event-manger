import mongoose, { Document, Types } from "mongoose";
import { Role } from "@/types";

export interface Iuser extends Document {
  name: string;
  email: string;
  image?: Types.ObjectId;
  role: Role;
  isVerified: boolean;
  sessions?: Types.ObjectId[];
  accounts?: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new mongoose.Schema<Iuser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: { type: Types.ObjectId, ref: "Media", required: false },
    role: { type: String, enum: Object.values(Role), default: Role.PLAYER },
    isVerified: { type: Boolean, default: false },
    sessions: [{ type: Types.ObjectId, ref: "Session" }],
    accounts: [{ type: Types.ObjectId, ref: "Account" }],
  },
  { timestamps: true },
);

const User = mongoose.models.User || mongoose.model<Iuser>("User", UserSchema);

export default User;
