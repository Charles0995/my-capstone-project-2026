import {
  createStore,
  createEvent,
  addTier,
  bookTickets,
  cancelBooking,
  findBookingByReference,
  joinWaitlist
} from "../src/domain/inventory.js";

const store = createStore();

const event = createEvent(store, {
  title: "JavaScript Summit",
  city: "Lagos",
  venue: "Main Hall",
  date: "2027-01-20"
});

const tier = addTier(event, {
  name: "General",
  priceCents: 5000,
  capacity: 3
});

console.log("Event created");

const ada = bookTickets(
  store,
  event.id,
  tier.id,
  "Ada",
  2
);

console.log(
  `Ada booked 2 tickets (${ada.reference})`
);

try {
  bookTickets(
    store,
    event.id,
    tier.id,
    "Bayo",
    2
  );
} catch (error) {
  console.log(
    `Bayo refused: ${error.code}`
  );
}

const chioma = bookTickets(
  store,
  event.id,
  tier.id,
  "Chioma",
  1
);

console.log("Event sold out");

joinWaitlist(
  store,
  event.id,
  tier.id,
  "David"
);

joinWaitlist(
  store,
  event.id,
  tier.id,
  "Efe"
);

console.log("David joined waitlist");
console.log("Efe joined waitlist");

const found = findBookingByReference(
  store,
  ada.reference
);

console.log(
  `Found booking: ${found.customerName}`
);

cancelBooking(store, ada.reference);

console.log("Ada cancelled");

console.log(
  `Next in line: ${tier.waitlist.peek().attendeeName}`
);

console.log(
  `Seats remaining: ${tier.seatsRemaining}`
);