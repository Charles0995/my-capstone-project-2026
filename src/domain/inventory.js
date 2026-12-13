import { DomainError } from "./errors.js";
import { newId, newReference } from "./ids.js";
import { Queue } from "./waitlistQueue.js";

function requireString(value, field) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new DomainError(
      "VALIDATION",
      `${field} must be a non-empty string`
    );
  }
}

function requireWholeNumber(value, field) {
  if (!Number.isInteger(value)) {
    throw new DomainError(
      "VALIDATION",
      `${field} must be a whole number`
    );
  }
}

function requirePositiveInteger(value, field) {
  requireWholeNumber(value, field);

  if (value <= 0) {
    throw new DomainError(
      "VALIDATION",
      `${field} must be greater than zero`
    );
  }
}

function requireStore(store) {
  if (!store || typeof store !== "object") {
    throw new DomainError("VALIDATION", "Invalid store");
  }
}

export function createStore() {
  return {
    events: new Map(),
    bookingsByReference: new Map()
  };
}

export function createEvent(store, { title, city, venue, date }) {
  requireStore(store);

  requireString(title, "title");
  requireString(city, "city");
  requireString(venue, "venue");
  requireString(date, "date");

  const parsedDate = new Date(date);

if (Number.isNaN(parsedDate.getTime())) {
  throw new DomainError(
    "VALIDATION",
    "date must be a valid date"
  );
}

const event = {
  id: newId(),
  title,
  city,
  venue,
  date,
  published: false,
  tiers: new Map()
};

  store.events.set(event.id, event);

  return event;
}

export function addTier(event, { name, priceCents, capacity }) {
  if (!event) {
    throw new DomainError("VALIDATION", "Event required");
  }

  requireString(name, "name");
  requirePositiveInteger(priceCents, "priceCents");
  requirePositiveInteger(capacity, "capacity");

  const tier = {
    id: newId(),
    name,
    priceCents,
    capacity,
    seatsRemaining: capacity,
    waitlist: new Queue()
  };

  event.tiers.set(tier.id, tier);

  return tier;
}

export function bookTickets(
  store,
  eventId,
  tierId,
  customerName,
  quantity
) {
  requireStore(store);

  requireString(customerName, "customerName");
  requirePositiveInteger(quantity, "quantity");

  if (quantity < 1 || quantity > 10) {
    throw new DomainError(
      "VALIDATION",
      "quantity must be between 1 and 10"
    );
  }

  const event = store.events.get(eventId);

  if (!event) {
    throw new DomainError("NOT_FOUND", "Event not found");
  }

  const tier = event.tiers.get(tierId);

  if (!tier) {
    throw new DomainError("NOT_FOUND", "Tier not found");
  }

  if (tier.seatsRemaining < quantity) {
    throw new DomainError(
      "SOLD_OUT",
      "Not enough seats available"
    );
  }

  tier.seatsRemaining -= quantity;

  const booking = {
    id: newId(),
    reference: newReference(),
    eventId,
    tierId,
    customerName,
    quantity,
    status: "ACTIVE"
  };

  store.bookingsByReference.set(
    booking.reference,
    booking
  );

  return booking;
}

export function cancelBooking(store, reference) {
  requireStore(store);
  requireString(reference, "reference");

  const booking =
    store.bookingsByReference.get(reference);

  if (!booking) {
    throw new DomainError(
      "NOT_FOUND",
      "Booking not found"
    );
  }

  if (booking.status === "CANCELLED") {
    throw new DomainError(
      "VALIDATION",
      "Booking already cancelled"
    );
  }

  const event = store.events.get(booking.eventId);

  const tier = event.tiers.get(booking.tierId);

  tier.seatsRemaining += booking.quantity;
  booking.status = "CANCELLED";

  return booking;
}

export function findBookingByReference(
  store,
  reference
) {
  requireStore(store);
  requireString(reference, "reference");

  return (
    store.bookingsByReference.get(reference) ?? null
  );
}

export function joinWaitlist(
  store,
  eventId,
  tierId,
  attendeeName
) {
  requireStore(store);

  requireString(attendeeName, "attendeeName");

  const event = store.events.get(eventId);

  if (!event) {
    throw new DomainError(
      "NOT_FOUND",
      "Event not found"
    );
  }

  const tier = event.tiers.get(tierId);

  if (!tier) {
    throw new DomainError(
      "NOT_FOUND",
      "Tier not found"
    );
  }

  const entry = {
    id: newId(),
    attendeeName
  };

  tier.waitlist.enqueue(entry);

  return entry;
}