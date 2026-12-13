import { DomainError } from "./errors.js";
import { mergeSort } from "./sorting.js";

function tieBreak(a, b) {
  const titleCompare = a.title.localeCompare(
    b.title
  );

  if (titleCompare !== 0) {
    return titleCompare;
  }

  return a.id.localeCompare(b.id);
}

function parseDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new DomainError(
      "VALIDATION",
      "Invalid date"
    );
  }

  return date;
}

export function filterEvents(
  summaries,
  {
    q,
    city,
    from,
    to,
    maxPriceCents,
    onlyAvailable
  } = {}
) {
  let result = [...summaries];

  if (q) {
    const searchText = q.toLowerCase();

    result = result.filter(
      event =>
        event.title
          .toLowerCase()
          .includes(searchText) ||
        event.venue
          .toLowerCase()
          .includes(searchText)
    );
  }

  if (city) {
    const wantedCity =
      city.toLowerCase();

    result = result.filter(
      event =>
        event.city.toLowerCase() ===
        wantedCity
    );
  }

  if (from) {
    const fromDate =
      parseDate(from);

    result = result.filter(
      event =>
        new Date(event.date) >=
        fromDate
    );
  }

  if (to) {
    let toDate;

    if (
      /^\d{4}-\d{2}-\d{2}$/.test(to)
    ) {
      toDate = new Date(
        `${to}T23:59:59.999`
      );
    } else {
      toDate = parseDate(to);
    }

    result = result.filter(
      event =>
        new Date(event.date) <=
        toDate
    );
  }

  if (
    maxPriceCents !== undefined
  ) {
    if (
      !Number.isInteger(
        maxPriceCents
      )
    ) {
      throw new DomainError(
        "VALIDATION",
        "Price must be a whole number"
      );
    }

    result = result.filter(
      event =>
        event.cheapestPriceCents !==
          null &&
        event.cheapestPriceCents <=
          maxPriceCents
    );
  }

  if (onlyAvailable) {
    result = result.filter(
      event =>
        event.seatsRemaining > 0
    );
  }

  return result;
}

export function sortEvents(
  summaries,
  sortBy
) {
  if (!sortBy) {
    return [...summaries];
  }

  if (sortBy === "date") {
    return mergeSort(
      summaries,
      (a, b) => {
        const difference =
          new Date(a.date) -
          new Date(b.date);

        if (difference !== 0) {
          return difference;
        }

        return tieBreak(a, b);
      }
    );
  }

  if (sortBy === "price") {
    return mergeSort(
      summaries,
      (a, b) => {
        if (
          a.cheapestPriceCents ===
          null
        ) {
          return 1;
        }

        if (
          b.cheapestPriceCents ===
          null
        ) {
          return -1;
        }

        const difference =
          a.cheapestPriceCents -
          b.cheapestPriceCents;

        if (difference !== 0) {
          return difference;
        }

        return tieBreak(a, b);
      }
    );
  }

  if (
    sortBy ===
    "availability"
  ) {
    return mergeSort(
      summaries,
      (a, b) => {
        const difference =
          b.seatsRemaining -
          a.seatsRemaining;

        if (difference !== 0) {
          return difference;
        }

        return tieBreak(a, b);
      }
    );
  }

  throw new DomainError(
    "VALIDATION",
    "Unknown sort option"
  );
}

export function searchEvents(
  summaries,
  criteria,
  sortBy
) {
  const filtered =
    filterEvents(
      summaries,
      criteria
    );

  return sortEvents(
    filtered,
    sortBy
  );
}