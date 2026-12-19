import { Schema, models, model } from "mongoose";

const TestimonialSchema = new Schema(
  {
    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    designation: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    review: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 5,
    },
    image: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const Testimonial =
  models.Testimonial || model("Testimonial", TestimonialSchema);

export default Testimonial;

