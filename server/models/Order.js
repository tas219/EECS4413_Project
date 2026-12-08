import mongoose from "mongoose";

const { Schema } = mongoose;

const addressSchema = new Schema({
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    province: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true }
}, { _id: false });

const orderItemSchema = new Schema({
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    brand: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isSafeInteger
    },
    unitPriceCents: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger
    }
}, { _id: false });

const orderSchema = new Schema({
    orderNumber: { type: String, required: true, unique: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    customer: {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true }
    },
    shippingAddress: { type: addressSchema, required: true },
    billingAddress: { type: addressSchema, required: true },
    items: {
        type: [orderItemSchema],
        required: true,
        validate: {
            validator: items => items.length > 0,
            message: "An order must contain at least one item."
        }
    },
    totals: {
        subtotalCents: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
        taxCents: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
        shippingCents: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
        totalCents: { type: Number, required: true, min: 0, validate: Number.isSafeInteger }
    },
    status: {
        type: String,
        enum: ["placed", "shipped", "delivered", "cancelled"],
        default: "placed"
    }
}, { timestamps: true });

orderSchema.index({ createdAt: -1 });
orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ "items.productId": 1, createdAt: -1 });

export default mongoose.model("Order", orderSchema);