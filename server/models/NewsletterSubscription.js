import mongoose from "mongoose";

const newsletterSubscriptionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        }
    },
    { timestamps: true }
);

export default mongoose.model(
    "NewsletterSubscription",
    newsletterSubscriptionSchema
);
