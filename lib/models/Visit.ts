
import mongoose, { Schema, Model } from "mongoose";

export interface IVisit {
  visitorId: string;
  visitDate: string;
  createdAt?: Date;
}

const VisitSchema = new Schema<IVisit>(
  {
    visitorId: {
      type: String,
      required: true,
    },
    visitDate: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

VisitSchema.index(
  { visitorId: 1, visitDate: 1 },
  { unique: true }
);

const Visit: Model<IVisit> =
  mongoose.models.Visit ||
  mongoose.model<IVisit>("Visit", VisitSchema);

export default Visit;
