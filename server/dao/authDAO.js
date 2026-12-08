import User from "../models/User.js";

// Find a user by email.
export const findByEmail = (email) => {
    return User.findOne({ email });
};

// Retrieve a user with their password hash for login.
export const findByEmailWithPassword = (email) => {
    return User.findOne({ email }).select("+passwordHash");
};

// Find a user by their MongoDB ID.
export const findById = (id) => {
    return User.findById(id);
};

// Create a new customer account.
export const createUser = (userData) => {
    return User.create(userData);
};

// Update an existing customer account.
export const updateUser = (
    id,
    {
        firstName,
        lastName,
        email,
        shippingAddress,
        billingAddress,
        paymentMethodId
    }
) => {
    const fields = {
        firstName,
        lastName,
        email
    };

    // Update shipping address when provided.
    if (shippingAddress !== undefined) {
        fields.shippingAddress = shippingAddress;
    }

    // Update billing address when provided.
    if (billingAddress !== undefined) {
        fields.billingAddress = billingAddress;
    }

    // Update saved payment method when provided.
    if (paymentMethodId !== undefined) {
        fields.paymentMethodId = paymentMethodId;
    }

    return User.findByIdAndUpdate(
        id,
        { $set: fields },
        {
            new: true,
            runValidators: true
        }
    );
};