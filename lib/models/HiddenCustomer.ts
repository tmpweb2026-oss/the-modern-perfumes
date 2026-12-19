import { Schema, models, model } from "mongoose";

const HiddenCustomerSchema = new Schema(
  {
    phone: { type: String, required: true, unique: true, trim: true },
  },
  { timestamps: true }
);

const HiddenCustomer =
  models.HiddenCustomer || model("HiddenCustomer", HiddenCustomerSchema);

export default HiddenCustomer;
