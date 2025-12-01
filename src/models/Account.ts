// @/models/Account.ts
import mongoose, { Document, Model, Types } from "mongoose";
import { Proviers } from "@/types";

export interface IAccount extends Document {
  user: Types.ObjectId;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
  idToken?: string;
  scope?: string;
  tokenType?: string;
  provider: Proviers;
  providerAccountId: string;
  createdAt: Date;
  updatedAt: Date;
}

const AccountSchema = new mongoose.Schema<IAccount>(
  {
    user: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    accessToken: {
      type: String,
      required: true,
    },
    refreshToken: {
      type: String,
      required: true,
    },
    accessTokenExpiresAt: {
      type: Date,
      required: true,
    },
    refreshTokenExpiresAt: {
      type: Date,
      required: true,
    },
    idToken: {
      type: String,
    },
    scope: {
      type: String,
    },
    tokenType: {
      type: String,
    },
    provider: {
      type: String,
      enum: Object.values(Proviers),
      required: true,
    },
    providerAccountId: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

const Account: Model<IAccount> =
  mongoose.models.Account || mongoose.model<IAccount>("Account", AccountSchema);

export default Account;
