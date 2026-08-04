const stayImage = (stem, alt, objectPosition = "50% 50%") => Object.freeze({
  id: stem,
  alt,
  base: `/images/stays/${stem}-1600`,
  avifSrcSet: `/images/stays/${stem}-640.avif 640w, /images/stays/${stem}-1600.avif 1600w`,
  webpSrcSet: `/images/stays/${stem}-640.webp 640w, /images/stays/${stem}-1600.webp 1600w`,
  thumbnail: `/images/stays/${stem}-640.webp`,
  objectPosition,
});

export const stayOverviewPhotos = Object.freeze({
  rooms: stayImage(
    "guesthouse-exterior-main",
    "Фасад корпуса с номерами и газон перед зданием",
    "50% 58%",
  ),
  cottage: stayImage(
    "cottage-exterior-main",
    "Двухэтажный деревянный коттедж с открытой террасой",
    "50% 55%",
  ),
});

const sharedRoomPhotos = Object.freeze({
  bathroom: stayImage(
    "room-bathroom",
    "Собственный санузел номера с душем, раковиной и туалетом",
    "50% 52%",
  ),
  wardrobe: stayImage(
    "room-wardrobe",
    "Гардеробная зона номера с полками и местом для одежды",
    "50% 48%",
  ),
});

export const roomPresentations = Object.freeze([
  Object.freeze({
    id: "double",
    title: "Номер с одной двуспальной кроватью",
    shortTitle: "Двуспальная кровать",
    stat: "1 номер · до 2 гостей",
    bedLabel: "1 двуспальная кровать",
    description: "Каждый номер оборудован кондиционером, современным телевизором, собственным санузлом и гардеробом.",
    photos: Object.freeze([
      stayImage("room-double-main", "Номер с одной двуспальной деревянной кроватью", "50% 48%"),
      stayImage("room-double-tv", "Двуспальная кровать и современный телевизор в номере", "50% 50%"),
      sharedRoomPhotos.bathroom,
      sharedRoomPhotos.wardrobe,
    ]),
  }),
  Object.freeze({
    id: "twin",
    title: "Номер с двумя односпальными кроватями",
    shortTitle: "Две односпальные кровати",
    stat: "2 номера · до 2 гостей в каждом",
    bedLabel: "2 односпальные кровати",
    description: "Каждый номер оборудован кондиционером, современным телевизором, собственным санузлом и гардеробом.",
    photos: Object.freeze([
      stayImage("room-twin-main", "Номер с двумя отдельными односпальными кроватями", "50% 52%"),
      stayImage("room-twin-tv-air-conditioner", "Телевизор, кондиционер и зона отдыха в номере с двумя кроватями", "50% 45%"),
      sharedRoomPhotos.bathroom,
      sharedRoomPhotos.wardrobe,
    ]),
  }),
  Object.freeze({
    id: "triple",
    title: "Номер с тремя односпальными кроватями",
    shortTitle: "Три односпальные кровати",
    stat: "2 номера · до 3 гостей в каждом",
    bedLabel: "3 односпальные кровати",
    description: "Каждый номер оборудован кондиционером, современным телевизором, собственным санузлом и гардеробом.",
    photos: Object.freeze([
      stayImage("room-triple-main", "Общий вид номера с тремя односпальными кроватями", "50% 52%"),
      stayImage("room-triple-beds", "Односпальные кровати в трёхместном номере", "50% 48%"),
      stayImage("room-triple-tv-air-conditioner", "Телевизор и кондиционер в номере с тремя кроватями", "50% 45%"),
      sharedRoomPhotos.bathroom,
      sharedRoomPhotos.wardrobe,
    ]),
  }),
]);

export const cottagePresentation = Object.freeze({
  id: "cottage",
  title: "Коттедж",
  shortTitle: "Коттедж целиком",
  stat: "До 15 гостей",
  bedLabel: "Коттедж целиком",
  description: "В коттедже есть оборудованная кухня, просторная зона отдыха и бильярдный стол. Дрова и пользование беседкой уже входят в стоимость проживания.",
  photos: Object.freeze([
    stayOverviewPhotos.cottage,
    stayImage("cottage-exterior-grounds", "Коттедж среди деревьев на территории хозяйства", "50% 55%"),
    stayImage("cottage-lounge", "Просторная общая зона внутри деревянного коттеджа", "50% 50%"),
    stayImage("cottage-bedroom", "Спальня с двумя односпальными кроватями в коттедже", "50% 50%"),
    stayImage("cottage-billiards", "Бильярдный стол и зона отдыха в коттедже", "50% 48%"),
    stayImage("cottage-bathroom", "Санузел с душевой кабиной в коттедже", "50% 48%"),
    stayImage("cottage-gazebo", "Деревянная беседка со столом на территории", "50% 50%"),
    stayImage("cottage-fireplace", "Каменный дровяной камин в коттедже", "50% 50%"),
    stayImage("cottage-upper-gallery", "Верхняя галерея и деревянный интерьер коттеджа", "50% 48%"),
  ]),
});

const roomPresentationById = new Map(roomPresentations.map((room) => [room.id, room]));

export function getRoomPresentation(id) {
  return roomPresentationById.get(id) ?? roomPresentations[0];
}
