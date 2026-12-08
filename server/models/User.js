import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
    address: {
        type: String,
        trim: true
    },
    city: {
        type: String,
        trim: true
    },
    province: {
        type: String,
        trim: true,
        uppercase: true
    },
    postalCode: {
        type: String,
        trim: true,
        uppercase: true
    },
    phone: {
        type: String,
        trim: true
    }
}, { _id: false });

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true
    },

    lastName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    passwordHash: {
        type: String,
        required: true,
        select: false
    },

    role: {
        type: String,
        enum: ["customer", "admin"],
        default: "customer"
    },

    shippingAddress: addressSchema,

    billingAddress: addressSchema,

    paymentMethodId: {
        type: String,
        enum: [
            "demo_approved",
            "demo_declined"
        ],
        default: "demo_approved",
        required: true
    }

}, { timestamps: true });

// Return public account information without
// exposing the customer's password hash.
userSchema.methods.toPublic = function () {
    return {
        id: this._id.toString(),

        firstName: this.firstName,

        lastName: this.lastName,

        email: this.email,

        role: this.role,

        shippingAddress:
            this.shippingAddress?.toObject() ?? null,

        billingAddress:
            this.billingAddress?.toObject() ?? null,

        paymentMethodId:
            this.paymentMethodId ?? "demo_approved"
    };
};

export default mongoose.model("User", userSchema);