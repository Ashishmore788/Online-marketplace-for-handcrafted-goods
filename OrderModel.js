import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        quantity: { type: Number, required: true },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Track seller
      },
    ],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
        enum: ["Pending", "Shipped", "Delivered", "Canceled"],
      default: "Pending",
    },
    paymentMethod: {
      type: String,
      enum: ["COD", "Credit Card", "UPI"],
      required: true,
    },
    transactionId: { type: String },
    deliveryAddress: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postal_code: { type: String, required: true },
      country: { type: String, default: "IN" },
    },
    deliveredAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);
