
import mongoose, { Schema, models, model } from "mongoose";

const AdminSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    name: {
      type: String,
      default: "Administrator",
      trim: true,
    },

    role: {
      type: String,
      enum: ["admin"],
      default: "admin",
    },

    active: {
      type: Boolean,
      default: true,
    },

    sessionVersion: {
      type: Number,
      default: 0,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Admin = models.Admin || model("Admin", AdminSchema);

export default Admin;
      