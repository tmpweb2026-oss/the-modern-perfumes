import mongoose, { Schema, models, model } from "mongoose";

const ProductSizeSchema = new Schema(
  {
    size: {
      type: String,
      required: true,
      enum: ["3g", "6g", "12g", "25g", "50g", "100g", "250g", "500g", "1000g", "50ml Spray", "5ml Tester"],
    },
    regularPrice: {
      type: Number,
      default: null,
      min: 0,
    },
    salePrice: {
      type: Number,
      default: null,
      min: 0,
    },
    image: {
      type: String,
      default: "",
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    productCode: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      index: true,
    },
    name: {
      type: String,
      default: "",
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    longDescription: {
      type: String,
      default: "",
      trim: true,
    },
    fragranceProfile: {
      type: String,
      default: "",
      trim: true,
      maxlength: 10000,
    },
    fragranceIntroduction: {
      type: String,
      default: "",
      trim: true,
      maxlength: 5000,
    },
    topNotes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    middleNotes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    baseNotes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    mainAccords: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    compareAtPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    sizes: {
      type: [ProductSizeSchema],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      default: "",
      trim: true,
    },
    categoryOther: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    brand: {
      type: String,
      default: "",
      trim: true,
    },
    manufacturer: {
      type: String,
      default: "",
      trim: true,
    },
    type: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    gender: {
      type: String,
      enum: ["men", "women", "unisex", "other"],
      default: "unisex",
    },
    genderOther: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    bestSeller: {
      type: Boolean,
      default: false,
    },
    newArrival: {
      type: Boolean,
      default: false,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Product =
  models.Product || model("Product", ProductSchema);

export default Product;
