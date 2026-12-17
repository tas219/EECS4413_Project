import { EventEmitter } from "node:events";

// Observer pattern: the subject.
// Controllers emit events here and observers subscribe to them.
// The code that emits an event does not know who is listening
export const EVENTS = {
    PRODUCT_CREATED: "product:created",
    PRODUCT_RESTOCKED: "product:restocked",
    COMMUNICATION_SENT: "communication:sent"
};

export const shopEvents = new EventEmitter();
