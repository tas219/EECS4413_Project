function formatPrice(cents) {
    return (cents / 100).toFixed(2);
}

export async function sendOrderConfirmation(order) {
    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;

    if (!serviceId || !templateId || !publicKey || !privateKey) {
        throw new Error("Missing EmailJS configuration.");
    }

    const response = await fetch(
        "https://api.emailjs.com/api/v1.0/email/send",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                service_id: serviceId,
                template_id: templateId,
                user_id: publicKey,
                accessToken: privateKey,

                template_params: {
                    email: order.customer.email,
                    customer_name: order.customer.firstName,
                    order_id: order.orderNumber,

                    orders: order.items.map(item => ({
                        name: item.name,
                        units: item.quantity,
                        price: formatPrice(
                            item.unitPriceCents * item.quantity
                        )
                    })),

                    cost: {
                        subtotal: formatPrice(
                            order.totals.subtotalCents
                        ),
                        shipping: formatPrice(
                            order.totals.shippingCents
                        ),
                        tax: formatPrice(
                            order.totals.taxCents
                        ),
                        total: formatPrice(
                            order.totals.totalCents
                        )
                    }
                }
            }),

            signal: AbortSignal.timeout(15000)
        }
    );

    const result = await response.text();

    if (!response.ok) {
        throw new Error(`EmailJS error: ${result}`);
    }

    console.log("Gloriosa confirmation email accepted by EmailJS.");
    console.log("Recipient:", order.customer.email);
    console.log("Order Number:", order.orderNumber);

    return result;
}

export async function sendPasswordReset(user, resetLink) {
    const response = await fetch(
        "https://api.emailjs.com/api/v1.0/email/send",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                service_id: process.env.EMAILJS_SERVICE_ID,
                template_id: process.env.EMAILJS_RESET_TEMPLATE_ID,
                user_id: process.env.EMAILJS_PUBLIC_KEY,
                accessToken: process.env.EMAILJS_PRIVATE_KEY,

                template_params: {
                    email: user.email,
                    customer_name: user.firstName,
                    link: resetLink
                }
            }),

            signal: AbortSignal.timeout(15000)
        }
    );

    const result = await response.text();

    if (!response.ok) {
        throw new Error(`EmailJS password reset error: ${result}`);
    }

    console.log("Password reset email accepted by EmailJS.");

    return result;
}