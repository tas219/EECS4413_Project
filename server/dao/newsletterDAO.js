import NewsletterSubscription from "../models/NewsletterSubscription.js";

export const findByUser = (userId) => {
    return NewsletterSubscription.findOne({ userId }).lean();
};

export const subscribe = (userId, email) => {
    return NewsletterSubscription.findOneAndUpdate(
        { userId },
        { $set: { email } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
};

export const unsubscribe = (userId) => {
    return NewsletterSubscription.deleteOne({ userId });
};

export const findAllSubscribers = () => {
    return NewsletterSubscription.find()
        .populate("userId", "firstName")
        .lean();
};

export const countSubscribers = () => {
    return NewsletterSubscription.countDocuments();
};
