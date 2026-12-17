import bcrypt from "bcryptjs";
import { randomBytes, createHash } from "node:crypto";

import {
    findByEmail,
    findByEmailWithPassword,
    createUser,
    updateUser,
    savePasswordResetToken,
    resetPasswordWithToken
} from "../dao/authDAO.js";

import { signToken } from "../middleware/auth.js";
import { sendPasswordReset } from "../services/emailService.js";

const provinces = new Set([
    "AB", "BC", "MB", "NB", "NL", "NS", "NT",
    "NU", "ON", "PE", "QC", "SK", "YT"
]);

const paymentMethods = new Set([
    "payment_approved",
    "payment_declined"
]);

const addressFields = [
    "address",
    "city",
    "province",
    "postalCode",
    "phone"
];

function isNonBlankString(value) {
    return (
        typeof value === "string" &&
        value.trim().length > 0
    );
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPaymentMethod(paymentMethodId) {
    return paymentMethods.has(paymentMethodId);
}

function parseAddress(value) {
    if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value)
    ) {
        return null;
    }

    if (
        !addressFields.every(
            field => isNonBlankString(value[field])
        )
    ) {
        return null;
    }

    const province =
        value.province.trim().toUpperCase();

    const postalCode =
        value.postalCode
            .replace(/\s/g, "")
            .toUpperCase();

    if (
        !provinces.has(province) ||
        !/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(postalCode)
    ) {
        return null;
    }

    return {
        address: value.address.trim(),
        city: value.city.trim(),
        province,
        postalCode:
            `${postalCode.slice(0, 3)} ${postalCode.slice(3)}`,
        phone: value.phone.trim()
    };
}

// Register a new customer.
export const signup = async (req, res) => {
    try {
        const body = req.body ?? {};

        const {
            firstName,
            lastName,
            email,
            password,
            paymentMethodId = "payment_approved"
        } = body;

        if (
            ![
                firstName,
                lastName,
                email,
                password
            ].every(isNonBlankString)
        ) {
            return res.status(400).json({
                message:
                    "First name, last name, email, and password are required."
            });
        }

        const normalizedEmail =
            email.trim().toLowerCase();

        if (!isValidEmail(normalizedEmail)) {
            return res.status(400).json({
                message:
                    "Please enter a valid email address."
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                message:
                    "Password must be at least 8 characters and at most 72 bytes."
            });
        }

        const shippingAddress = parseAddress(
            body.shippingAddress
        );

        const billingAddress = parseAddress(
            body.billingAddress
        );

        if (!shippingAddress || !billingAddress) {
            return res.status(400).json({
                message:
                    "Enter complete shipping and billing addresses with a valid province and postal code."
            });
        }

        if (!isValidPaymentMethod(paymentMethodId)) {
            return res.status(400).json({
                message:
                    "Please select a valid payment method."
            });
        }

        // Validate card information submitted during signup.
        let cardInfo;

        if (body.card_info !== undefined) {
            const {
                name,
                number,
                expiry
            } = body.card_info ?? {};

            if (
                !isNonBlankString(name) ||
                typeof number !== "string" ||
                !/^\d{16}$/.test(number) ||
                typeof expiry !== "string" ||
                !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)
            ) {
                return res.status(400).json({
                    message: "Invalid card information."
                });
            }

            const [month, year] =
                expiry.split("/").map(Number);

            const expiryDate = new Date(
                2000 + year,
                month,
                1
            );

            if (expiryDate <= new Date()) {
                return res.status(400).json({
                    message: "Your card has expired."
                });
            }

            // Never store the CVV.
            cardInfo = {
                name: name.trim(),
                number,
                expiry
            };
        }

        const existingUser = await findByEmail(
            normalizedEmail
        );

        if (existingUser) {
            return res.status(409).json({
                message:
                    "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        const user = await createUser({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: normalizedEmail,
            passwordHash,
            role: "customer",
            shippingAddress,
            billingAddress,

            // Use the same simulated payment logic as checkout.
            paymentMethodId: cardInfo
                ? (
                    cardInfo.number.endsWith("1234")
                        ? "payment_approved"
                        : "payment_declined"
                )
                : paymentMethodId,

            ...(cardInfo
                ? { card_info: cardInfo }
                : {}
            )
        });

        return res.status(201).json({
            message: "Account created successfully.",
            user: user.toPublic()
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message:
                    "An account with this email already exists."
            });
        }

        console.error("Signup error:", error);

        return res.status(500).json({
            message: "Unable to create account."
        });
    }
};

// Authenticate a customer or administrator.
export const login = async (req, res) => {
    try {
        const { email, password } = req.body ?? {};

        if (
            ![email, password].every(isNonBlankString) ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                message:
                    "Please enter a valid email and password."
            });
        }

        const normalizedEmail =
            email.trim().toLowerCase();

        const user = await findByEmailWithPassword(
            normalizedEmail
        );

        if (
            !user ||
            !(await bcrypt.compare(
                password,
                user.passwordHash
            ))
        ) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        return res.status(200).json({
            message: "Login successful.",
            token: signToken(user),
            user: user.toPublic()
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Unable to sign in."
        });
    }
};

// Retrieve the authenticated user's account.
export const getCurrentUser = (req, res) => {
    return res.status(200).json(
        req.user.toPublic()
    );
};

// Update the authenticated user's account.
export const updateCurrentUser = async (req, res) => {
    try {
        const body = req.body ?? {};

        const {
            firstName,
            lastName,
            email
        } = body;

        if (
            ![
                firstName,
                lastName,
                email
            ].every(isNonBlankString)
        ) {
            return res.status(400).json({
                message:
                    "First name, last name, and email are required."
            });
        }

        const normalizedEmail =
            email.trim().toLowerCase();

        if (!isValidEmail(normalizedEmail)) {
            return res.status(400).json({
                message:
                    "Please enter a valid email address."
            });
        }

        const fields = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: normalizedEmail
        };

        // Validate and update shipping and billing addresses.
        for (const [key, label] of [
            ["shippingAddress", "shipping"],
            ["billingAddress", "billing"]
        ]) {
            if (body[key] === undefined) {
                continue;
            }

            const address = parseAddress(body[key]);

            if (!address) {
                return res.status(400).json({
                    message:
                        `Enter a complete ${label} address with a valid province and postal code.`
                });
            }

            fields[key] = address;
        }

        // Validate and update the saved payment method.
        if (body.paymentMethodId !== undefined) {
            if (
                !isValidPaymentMethod(
                    body.paymentMethodId
                )
            ) {
                return res.status(400).json({
                    message:
                        "Please select a valid payment method."
                });
            }

            fields.paymentMethodId =
                body.paymentMethodId;
        }

        // Validate and save updated card information.
        if (body.card_info !== undefined) {
            const {
                name,
                number,
                expiry
            } = body.card_info ?? {};

            if (
                !isNonBlankString(name) ||
                typeof number !== "string" ||
                !/^\d{16}$/.test(number) ||
                typeof expiry !== "string" ||
                !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)
            ) {
                return res.status(400).json({
                    message: "Invalid card information."
                });
            }

            const [month, year] =
                expiry.split("/").map(Number);

            const expiryDate = new Date(
                2000 + year,
                month,
                1
            );

            if (expiryDate <= new Date()) {
                return res.status(400).json({
                    message: "Your card has expired."
                });
            }

            // Save card information without the CVV.
            fields.card_info = {
                name: name.trim(),
                number,
                expiry
            };

            fields.paymentMethodId =
                number.endsWith("1234")
                    ? "payment_approved"
                    : "payment_declined";
        }

        // Prevent duplicate email addresses.
        const existingUser = await findByEmail(
            normalizedEmail
        );

        if (
            existingUser &&
            !existingUser._id.equals(req.user._id)
        ) {
            return res.status(409).json({
                message: "This email is already in use."
            });
        }

        const updatedUser = await updateUser(
            req.user._id,
            fields
        );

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

// Request a password reset email.
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body ?? {};

        if (
            !isNonBlankString(email) ||
            !isValidEmail(email.trim())
        ) {
            return res.status(400).json({
                message:
                    "Please enter a valid email address."
            });
        }

        const normalizedEmail =
            email.trim().toLowerCase();

        const successMessage =
            "If an account exists with this email, a password reset link will be sent.";

        const user = await findByEmail(
            normalizedEmail
        );

        if (!user) {
            return res.status(200).json({
                message: successMessage
            });
        }

        // Generate a secure random token.
        const token =
            randomBytes(32).toString("hex");

        // Only store the hashed token in MongoDB.
        const tokenHash = createHash("sha256")
            .update(token)
            .digest("hex");

        // Token expires after 15 minutes.
        const expiresAt = new Date(
            Date.now() + 15 * 60 * 1000
        );

        const clientUrl = process.env.CLIENT_URL;

        if (!clientUrl) {
            throw new Error(
                "Missing CLIENT_URL configuration."
            );
        }

        const resetLink = new URL(
            "/forgot-password",
            clientUrl
        );

        resetLink.searchParams.set("token", token);

        await savePasswordResetToken(
            user._id,
            tokenHash,
            expiresAt
        );

        // Send the password reset email.
        sendPasswordReset(user, resetLink.toString())
            .catch(() => {
                console.error(
                    "Password reset email failed."
                );
            });

        return res.status(200).json({
            message: successMessage
        });

    } catch (error) {
        console.error(
            "Password reset request failed."
        );

        return res.status(500).json({
            message:
                "Unable to process password reset."
        });
    }
};

// Reset the password using the emailed token.
export const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body ?? {};

        if (
            typeof token !== "string" ||
            !/^[a-f0-9]{64}$/.test(token)
        ) {
            return res.status(400).json({
                message: "Invalid password reset link."
            });
        }

        if (
            !isNonBlankString(password) ||
            password.length < 8 ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                message:
                    "Password must be at least 8 characters and at most 72 bytes."
            });
        }

        const tokenHash = createHash("sha256")
            .update(token)
            .digest("hex");

        // Securely hash the new password.
        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        const user = await resetPasswordWithToken(
            tokenHash,
            passwordHash
        );

        if (!user) {
            return res.status(400).json({
                message:
                    "This password reset link is invalid or has expired."
            });
        }

        return res.status(200).json({
            message:
                "Password reset successfully. You can now log in."
        });

    } catch (error) {
        console.error("Password reset failed.");

        return res.status(500).json({
            message: "Unable to reset password."
        });
    }
};
