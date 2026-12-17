import * as newsletterDAO from "../dao/newsletterDAO.js";
import { shopEvents, EVENTS } from "../events/shopEvents.js";

const MAX_SUBJECT_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 2000;

export async function getMySubscription(req, res) {
    try {
        const subscription = await newsletterDAO.findByUser(req.user._id);
        return res.json({ subscribed: Boolean(subscription) });
    } catch (error) {
        console.error("Load newsletter status error:", error);
        return res
            .status(500)
            .json({ message: "Unable to load newsletter status." });
    }
}

export async function subscribe(req, res) {
    try {
        await newsletterDAO.subscribe(req.user._id, req.user.email);
        return res.status(201).json({ subscribed: true });
    } catch (error) {
        console.error("Subscribe error:", error);
        return res.status(500).json({ message: "Unable to subscribe." });
    }
}

export async function unsubscribe(req, res) {
    try {
        await newsletterDAO.unsubscribe(req.user._id);
        return res.json({ subscribed: false });
    } catch (error) {
        console.error("Unsubscribe error:", error);
        return res.status(500).json({ message: "Unable to unsubscribe." });
    }
}

// For Administrator - sending a message to every subscriber.
export async function sendCommunication(req, res) {
    const subject =
        typeof req.body?.subject === "string" ? req.body.subject.trim() : "";
    const message =
        typeof req.body?.message === "string" ? req.body.message.trim() : "";

    if (!subject || subject.length > MAX_SUBJECT_LENGTH) {
        return res.status(400).json({
            message: `Subject is required and must be ${MAX_SUBJECT_LENGTH} characters or fewer.`
        });
    }

    if (!message || message.length > MAX_MESSAGE_LENGTH) {
        return res.status(400).json({
            message: `Message is required and must be ${MAX_MESSAGE_LENGTH} characters or fewer.`
        });
    }

    try {
        const recipients = await newsletterDAO.countSubscribers();

        shopEvents.emit(EVENTS.COMMUNICATION_SENT, { subject, message });

        return res
            .status(202)
            .json({ message: "Message is being sent.", recipients });
    } catch (error) {
        console.error("Send communication error:", error);
        return res.status(500).json({ message: "Unable to send message." });
    }
}
