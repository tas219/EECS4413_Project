import mongoose from "mongoose";

// Address schema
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

// Card information schema
const cardInfoSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true
    },
    number: {
        type: String,
        trim: true
    },
    expiry: {
        type: String,
        trim: true
    }
}, { _id: false });

// User schema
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

    // Password reset token hash
    resetPasswordToken: {
        type: String,
        select: false
    },

    // Password reset expiration
    resetPasswordExpires: {
        type: Date,
        select: false
    },

    role: {
        type: String,
        enum: ["customer", "admin"],
        default: "customer"
    },

    shippingAddress: addressSchema,

    billingAddress: addressSchema,

    card_info: {
        type: cardInfoSchema,
        default: null
    },

    paymentMethodId: {
        type: String,
        enum: [
            "payment_approved",
            "payment_declined"
        ],
        default: "payment_approved",
        required: true
    }

}, { timestamps: true });

// Return public user information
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

        card_info:
            this.card_info?.toObject() ?? null,

        paymentMethodId:
            this.paymentMethodId ?? "payment_approved"
    };
};

export default mongoose.model("User", userSchema);