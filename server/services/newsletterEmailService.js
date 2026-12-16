export async function sendNewsletterEmail({ email, customerName, subject, message, footer }) {
    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_NEWSLETTER_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;

    if (!serviceId || !templateId || !publicKey || !privateKey) {
        throw new Error("Missing EmailJS newsletter configuration.");
    }

    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            service_id: serviceId,
            template_id: templateId,
            user_id: publicKey,
            accessToken: privateKey,
            template_params: {
            email,
            customer_name: customerName,
            subject,
            message,
            footer
            }
        }),
        signal: AbortSignal.timeout(15000)
    });

    const result = await response.text();

    if (!response.ok) {
        throw new Error(`EmailJS newsletter error: ${result}`);
    }

    return result;
}
