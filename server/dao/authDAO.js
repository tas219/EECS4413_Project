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
        paymentMethodId,
        card_info
    }
) => {
    const fields = {
        firstName,
        lastName,
        email
    };

    if (shippingAddress !== undefined) {
        fields.shippingAddress = shippingAddress;
    }

    if (billingAddress !== undefined) {
        fields.billingAddress = billingAddress;
    }

    if (paymentMethodId !== undefined) {
        fields.paymentMethodId = paymentMethodId;
    }

    if (card_info !== undefined) {
        fields.card_info = card_info;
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

// Store a password reset token hash.
export const savePasswordResetToken = (
    userId,
    tokenHash,
    expiresAt
) => {
    return User.findByIdAndUpdate(
        userId,
        {
            $set: {
                resetPasswordToken: tokenHash,
                resetPasswordExpires: expiresAt
            }
        },
        {
            new: true,
            runValidators: true
        }
    );
};

// Reset password using a valid, unexpired token.
// Remove the token so it cannot be used again.
export const resetPasswordWithToken = (
    tokenHash,
    passwordHash
) => {
    return User.findOneAndUpdate(
        {
            resetPasswordToken: tokenHash,
            resetPasswordExpires: {
                $gt: new Date()
            }
        },
        {
            $set: {
                passwordHash: passwordHash
            },
            $unset: {
                resetPasswordToken: "",
                resetPasswordExpires: ""
            }
        },
        {
            new: true,
            runValidators: true
        }
    );
};