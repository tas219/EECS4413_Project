import { shopEvents, EVENTS } from "../events/shopEvents.js";
import * as newsletterDAO from "../dao/newsletterDAO.js";
import { sendNewsletterEmail } from "../services/newsletterEmailService.js";

const footer =
    "\n\nYou received this email because you subscribed to Gloriosa newsletter!" +
    " You can unsubscribe at any time from your account.";

const DELAY_MS = 600;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function notifySubscribers(buildMessage) {
    const subscribers = await newsletterDAO.findAllSubscribers();

    for (const subscriber of subscribers) {
        const firstName = subscriber.userId?.firstName || "there";
        const { subject, text } = buildMessage(firstName);

        try {
            await sendNewsletterEmail({
                email: subscriber.email,
                customerName: firstName,
                subject,
                message: text,
                footer: footer.trim()
            });
        } catch (error) {
            console.error(
                `Newsletter email to ${subscriber.email} failed:`,
                error.message
            );
        }

        await wait(DELAY_MS);
    }
}

// Observer pattern: register a handler for an event.
// Errors are caught so that mail problem never crashes the server
function observe(event, handler) {
    shopEvents.on(event, (payload) => {
        handler(payload).catch((error) => {
            console.error(`Newsletter observer (${event}) failed:`, error);
        });
    });
}

observe(EVENTS.PRODUCT_CREATED, (product) =>
    notifySubscribers((firstName) => ({
        subject: `New at Gloriosa: ${product.name}`,
        text: `Hi ${firstName},\n\n${product.name} added to the store. Visit Gloriosa to take a look!`
    }))
);

observe(EVENTS.PRODUCT_RESTOCKED, (product) =>
    notifySubscribers((firstName) => ({
        subject: `Back in stock: ${product.name}`,
        text: `Hi ${firstName},\n\n${product.name} is back in stock at Gloriosa!`
    }))
);

observe(EVENTS.COMMUNICATION_SENT, ({ subject, message }) =>
    notifySubscribers((firstName) => ({
        subject,
        text: `Hi ${firstName},\n\n${message}`
    }))
);
