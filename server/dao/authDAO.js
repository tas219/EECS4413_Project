import User from "../models/User.js";

// Find a user by email
export const findByEmail = (email) => {
    return User.findOne({ email });
};

// Find a user by email, including their hashed password
export const findByEmailWithPassword = (email) => {
    return User.findOne({ email }).select("+passwordHash");
};

// Find a user by ID
export const findById = (id) => {
    return User.findById(id);
};

// Create a new user
export const createUser = (userData) => {
    return User.create(userData);
};

// Update user's account information
export const updateUser = (id, { firstName, lastName, email }) => {
    return User.findByIdAndUpdate(
        id,
        {
            $set: {
                firstName,
                lastName,
                email
            }
        },
        {
            new: true,
            runValidators: true
        }
    );
};