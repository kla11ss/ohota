import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateBookingTotal,
  formatNightlyRate,
  formatRubles,
  getSelectionCapacity,
  getStayById,
  roomTypes,
  stayCatalog,
} from "../src/booking/catalog.js";

const fullRoomSelection = {
  roomQuantities: { double: 1, twin: 2, triple: 2 },
};

test("catalog keeps canonical rates and typed room limits", () => {
  const rooms = getStayById("hotel-room");
  const cottage = getStayById("cottage");

  assert.equal(stayCatalog.length, 2);
  assert.equal(rooms.pricePerNight, 6_500);
  assert.equal(rooms.maxUnits, 5);
  assert.equal(cottage.pricePerNight, 45_000);
  assert.equal(cottage.capacityPerUnit, 15);
  assert.deepEqual(roomTypes.map(({ id, maxUnits, capacityPerUnit }) => ({
    id,
    maxUnits,
    capacityPerUnit,
  })), [
    { id: "double", maxUnits: 1, capacityPerUnit: 2 },
    { id: "twin", maxUnits: 2, capacityPerUnit: 2 },
    { id: "triple", maxUnits: 2, capacityPerUnit: 3 },
  ]);
  assert.equal(getStayById("hunter-house"), null);
});

test("capacity follows the mixed room selection", () => {
  assert.equal(getSelectionCapacity("hotel-room", fullRoomSelection), 12);
  assert.equal(getSelectionCapacity("hotel-room", {
    roomQuantities: { double: 0, twin: 1, triple: 1 },
  }), 5);
  assert.equal(getSelectionCapacity("cottage", { quantity: 1 }), 15);
});

test("known totals use nightly rate, nights, and selected unit count", () => {
  assert.equal(calculateBookingTotal("hotel-room", 1, fullRoomSelection), 32_500);
  assert.equal(calculateBookingTotal("hotel-room", 3, {
    roomQuantities: { double: 0, twin: 2, triple: 0 },
  }), 39_000);
  assert.equal(calculateBookingTotal("cottage", 2, { quantity: 1 }), 90_000);
});

test("price formatters use the public nightly rates", () => {
  assert.equal(formatRubles(6_500).replace(/\s/g, " "), "6 500 ₽");
  assert.equal(formatNightlyRate("hotel-room").replace(/\s/g, " "), "6 500 ₽/сутки");
  assert.equal(formatNightlyRate("cottage").replace(/\s/g, " "), "45 000 ₽/сутки");
});
