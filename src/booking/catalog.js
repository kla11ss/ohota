const rubleFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 0,
});

export const ROOM_PRICE_PER_NIGHT = 6_500;

export const roomTypes = Object.freeze([
  Object.freeze({
    id: "double",
    label: "Номер с одной двуспальной кроватью",
    shortLabel: "Двуспальная кровать",
    bedLabel: "1 двуспальная кровать",
    capacityPerUnit: 2,
    maxUnits: 1,
  }),
  Object.freeze({
    id: "twin",
    label: "Номер с двумя односпальными кроватями",
    shortLabel: "Две односпальные кровати",
    bedLabel: "2 односпальные кровати",
    capacityPerUnit: 2,
    maxUnits: 2,
  }),
  Object.freeze({
    id: "triple",
    label: "Номер с тремя односпальными кроватями",
    shortLabel: "Три односпальные кровати",
    bedLabel: "3 односпальные кровати",
    capacityPerUnit: 3,
    maxUnits: 2,
  }),
]);

export const ROOM_TYPE_IDS = Object.freeze(roomTypes.map((roomType) => roomType.id));
export const EMPTY_ROOM_QUANTITIES = Object.freeze({ double: 0, twin: 0, triple: 0 });

const roomTypeById = new Map(roomTypes.map((roomType) => [roomType.id, roomType]));

export const stayCatalog = Object.freeze([
  Object.freeze({
    id: "hotel-room",
    label: "Номера",
    description: "Три типа номеров с кондиционером, современным телевизором, собственным санузлом и гардеробом.",
    selectionType: "room-types",
    pricePerNight: ROOM_PRICE_PER_NIGHT,
    minUnits: 1,
    maxUnits: 5,
    unitLabel: "номер",
    roomTypes,
  }),
  Object.freeze({
    id: "cottage",
    label: "Коттедж",
    description: "Двухэтажный деревянный дом с оборудованной кухней, зоной отдыха, бильярдом и беседкой для группы до 15 гостей.",
    selectionType: "fixed",
    pricePerNight: 45_000,
    capacityPerUnit: 15,
    minUnits: 1,
    maxUnits: 1,
    unitLabel: "коттедж",
  }),
]);

export const STAY_CATALOG = stayCatalog;

export function getStayById(id) {
  return stayCatalog.find((stay) => stay.id === id) ?? null;
}

export function getRoomTypeById(id) {
  return roomTypeById.get(id) ?? null;
}

export function createRoomQuantities(initialRoomType = "double") {
  return {
    ...EMPTY_ROOM_QUANTITIES,
    ...(roomTypeById.has(initialRoomType) ? { [initialRoomType]: 1 } : { double: 1 }),
  };
}

export function getRoomQuantityTotal(roomQuantities = {}) {
  return roomTypes.reduce((total, roomType) => {
    const quantity = roomQuantities[roomType.id];
    return total + (Number.isInteger(quantity) && quantity > 0 ? quantity : 0);
  }, 0);
}

export function getRoomSelectionCapacity(roomQuantities = {}) {
  return roomTypes.reduce((total, roomType) => {
    const quantity = roomQuantities[roomType.id];
    return total + (Number.isInteger(quantity) && quantity > 0
      ? quantity * roomType.capacityPerUnit
      : 0);
  }, 0);
}

function resolveStay(stayOrId) {
  return typeof stayOrId === "string" ? getStayById(stayOrId) : stayOrId;
}

function getSelectedUnitCount(stay, selection = {}) {
  if (!stay) return 0;
  if (stay.selectionType === "room-types") return getRoomQuantityTotal(selection.roomQuantities);
  if (stay.selectionType === "fixed") return 1;
  return Number.isInteger(selection.quantity) ? selection.quantity : 0;
}

export function getSelectionCapacity(stayOrId, selection = {}) {
  const stay = resolveStay(stayOrId);
  if (!stay) return 0;
  if (stay.selectionType === "room-types") {
    return getRoomSelectionCapacity(selection.roomQuantities);
  }
  return stay.capacityPerUnit * getSelectedUnitCount(stay, selection);
}

export const getStayCapacity = getSelectionCapacity;

export function calculateBookingTotal(stayOrId, nights, selection = {}) {
  const stay = resolveStay(stayOrId);
  if (!stay || stay.pricePerNight === null || !Number.isInteger(nights) || nights < 1) {
    return null;
  }

  const unitCount = getSelectedUnitCount(stay, selection);
  return unitCount > 0 ? stay.pricePerNight * nights * unitCount : null;
}

export function formatRubles(value) {
  return Number.isFinite(value) ? `${rubleFormatter.format(value)} ₽` : "X ₽";
}

export const formatPrice = formatRubles;

export function formatNightlyRate(stayOrId) {
  const stay = resolveStay(stayOrId);
  return stay ? `${formatRubles(stay.pricePerNight)}/сутки` : "X ₽/сутки";
}
