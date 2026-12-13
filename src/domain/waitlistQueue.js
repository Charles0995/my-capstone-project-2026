import { performance } from "node:perf_hooks";

const BOOKINGS = 100_000;
const LOOKUPS = 500;

const bookings = [];
const bookingMap = new Map();

for (let i = 0; i < BOOKINGS; i++) {
  const booking = {
    reference: `REF${i}`
  };

  bookings.push(booking);
  bookingMap.set(booking.reference, booking);
}

const targets = [];

for (let i = 0; i < LOOKUPS; i++) {
  targets.push(`REF${BOOKINGS - 1 - i}`);
}

let start = performance.now();

for (const target of targets) {
  bookings.find(
    booking => booking.reference === target
  );
}

const arrayTime = performance.now() - start;

start = performance.now();

for (const target of targets) {
  bookingMap.get(target);
}

const mapTime = performance.now() - start;

console.log(
  `Array.find: ${arrayTime.toFixed(2)} ms`
);

console.log(
  `Map.get: ${mapTime.toFixed(2)} ms`
);