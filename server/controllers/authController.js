import bcrypt from "bcryptjs";

import {
    findByEmail,
    findByEmailWithPassword,
    createUser,
    updateUser
} from "../dao/authDAO.js";

import { signToken } from "../middleware/auth.js";

// Register a new customer
export const signup = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;

        if (![firstName, lastName, email, password].every(
            value => typeof value === "string" && value.trim()
        )) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        if (password.length < 8 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                message: "Password must be at least 8 characters and at most 72 bytes."
            });
        }

        const existingUser = await findByEmail(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await createUser({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: normalizedEmail,
            passwordHash
        });

        return res.status(201).json({
            message: "Account created successfully.",
            user: user.toPublic()
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error("Signup error:", error);

        return res.status(500).json({
            message: "Unable to create account."
        });
    }
};

// Sign in an existing customer
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (![email, password].every(
            value => typeof value === "string" && value.trim()
        ) || Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                message: "Please enter a valid email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await findByEmailWithPassword(normalizedEmail);

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = signToken(user);

        return res.status(200).json({
            message: "Login successful.",
            token,
            user: user.toPublic()
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Unable to sign in."
        });
    }
};

// Retrieve the signed-in customer's information
export const getCurrentUser = (req, res) => {
    return res.status(200).json(req.user.toPublic());
};

// Update the signed-in customer's information
export const updateCurrentUser = async (req, res) => {
    try {
        const { firstName, lastName, email } = req.body;

        if (![firstName, lastName, email].every(
            value => typeof value === "string" && value.trim()
        )) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        const existingUser = await findByEmail(normalizedEmail);

        if (
            existingUser &&
            existingUser._id.toString() !== req.user._id.toString()
        ) {
            return res.status(409).json({
                message: "This email is already in use."
            });
        }

        const updatedUser = await updateUser(req.user._id, {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: normalizedEmail
        });

        if (!updatedUser) {
            return res.status(404).json({
                message: "Account not found."
            });
        }

        return res.status(200).json({
            message: "Account updated successfully.",
            user: updatedUser.toPublic()
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This email is already in use."
            });
        }

        console.error("Account update error:", error);

        return res.status(500).json({
            message: "Unable to update account."
        });
    }
};