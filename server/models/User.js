import mongoose from "mongoose";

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
    }
}, { timestamps: true });

userSchema.methods.toPublic = function () {
    return {
        id: this._id.toString(),
        firstName: this.firstName,
        lastName: this.lastName,
        email: this.email,
        role: this.role
    };
};

export default mongoose.model("User", userSchema);
