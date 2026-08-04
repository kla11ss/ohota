const huntingImage = (stem) => `/images/hunting/${stem}`;

const responsivePhoto = ({ id, stem, fullWidth = 1600, alt, caption, objectPosition }) => ({
  id,
  base: huntingImage(`${stem}-1600`),
  avifSrcSet: `${huntingImage(`${stem}-640`)}.avif 640w, ${huntingImage(`${stem}-1600`)}.avif ${fullWidth}w`,
  webpSrcSet: `${huntingImage(`${stem}-640`)}.webp 640w, ${huntingImage(`${stem}-1600`)}.webp ${fullWidth}w`,
  alt,
  caption,
  objectPosition,
});

export const huntingGallery = [
  responsivePhoto({
    id: "deer-grounds",
    stem: "hunting-deer-grounds",
    alt: "Стадо пятнистых оленей на открытой территории у леса",
    caption: "Олени на территории хозяйства",
    objectPosition: "50% 45%",
  }),
  responsivePhoto({
    id: "deer-birch-grove",
    stem: "hunting-deer-birch-grove",
    fullWidth: 1350,
    alt: "Стадо пятнистых оленей среди берёз в вольере",
    caption: "Вольер среди берёз",
    objectPosition: "50% 43%",
  }),
  responsivePhoto({
    id: "enclosure-territory",
    stem: "hunting-enclosure-territory",
    alt: "Открытая территория вольера у смешанного леса",
    caption: "Территория вольера",
    objectPosition: "50% 48%",
  }),
  responsivePhoto({
    id: "observation-tower",
    stem: "hunting-observation-tower",
    alt: "Деревянная охотничья вышка на поляне у берёзового леса",
    caption: "Охотничья вышка",
    objectPosition: "42% 50%",
  }),
];

export const huntingIntro =
  "Организуем вольерную и сезонную охоту с сопровождением. Стоимость некоторых видов охоты зависит от возраста животного, массы и качества трофея. Актуальные сроки, наличие и условия необходимо уточнять перед бронированием.";

const enclosureOffers = [
  {
    id: "spotted-deer-males",
    category: "enclosure",
    animal: "Пятнистый олень",
    group: "Самцы",
    // TODO: уточнить точные границы возрастных категорий пятнистого оленя.
    rates: [
      { age: "От 7 лет", price: "от 70 000 до 100 000 ₽ + стоимость рогов" },
      { age: "5–6 лет", price: "60 000 ₽", trophyStatus: "trophy", note: "Трофейная категория." },
      { age: "2–5 лет", price: "50 000 ₽", trophyStatus: "non-trophy", note: "Шильник, нетрофейная категория." },
      { age: "До 1–3 лет", price: "35 000 ₽", trophyStatus: "non-trophy", note: "Сигалетки, нетрофейная категория." },
    ],
    note: "Итоговая стоимость взрослых самцов зависит от возраста и качества трофея.",
    order: 1,
  },
  {
    id: "spotted-deer-females",
    category: "enclosure",
    animal: "Пятнистый олень",
    group: "Самки",
    // TODO: уточнить формулировку возрастной категории самок пятнистого оленя.
    rates: [
      { age: "Отбраковка", price: "50 000 ₽" },
      { age: "До 3–4 лет", price: "45 000 ₽" },
    ],
    order: 2,
  },
  {
    id: "white-tailed-deer",
    category: "enclosure",
    animal: "Белохвостый олень",
    rates: [{ price: "от 80 000 до 100 000 ₽" }],
    order: 3,
  },
  {
    id: "red-deer",
    category: "enclosure",
    animal: "Благородный олень",
    rates: [{ price: "от 200 000 ₽" }],
    order: 4,
  },
  {
    id: "fallow-deer-male",
    category: "enclosure",
    animal: "Лань",
    group: "Самец",
    rates: [{ price: "от 70 000 до 100 000 ₽" }],
    order: 5,
  },
];

const wildOffers = [
  {
    id: "moose-rut",
    category: "wild",
    animal: "Лось на гону",
    seasonal: true,
    rates: [
      { label: "Стоимость добычи лося", price: "80 000 ₽" },
      { label: "Организация и сопровождение", price: "20 000 ₽", accompanimentRequired: true },
      { label: "Общая стоимость при заказе сопровождения", price: "100 000 ₽", total: true },
    ],
    order: 1,
  },
  {
    id: "bear",
    category: "wild",
    animal: "Медведь",
    seasonal: true,
    rates: [
      { weight: "Масса от 150 до 200 кг", price: "70 000 ₽" },
      { weight: "Масса 200 кг", price: "100 000 ₽" },
    ],
    note: "При массе более 200 кг за каждые следующие полные или начатые 5 кг добавляется 5 000 ₽.",
    order: 2,
  },
  {
    id: "wild-boar",
    category: "wild",
    animal: "Кабан",
    seasonal: true,
    rates: [{ price: "от 15 000 до 30 000 ₽" }],
    note: "Стоимость зависит от категории животного и условий охоты. Подробности необходимо уточнять.",
    order: 3,
  },
  {
    id: "duck",
    category: "wild",
    animal: "Утка",
    seasonal: true,
    rates: [{ label: "Путёвка", price: "2 000 ₽" }],
    order: 4,
  },
  {
    id: "black-grouse",
    category: "wild",
    animal: "Тетерев",
    seasonal: true,
    accompanimentRequired: true,
    rates: [{ price: "от 5 000 ₽" }],
    note: "Охота проводится с сопровождением.",
    order: 5,
  },
];

export const huntingCategories = [
  {
    id: "enclosure",
    label: "Вольерная охота",
    notice:
      "Охота на оленей в вольере проводится круглый год. Доступность конкретного животного необходимо уточнять перед бронированием.",
    offers: enclosureOffers,
  },
  {
    id: "wild",
    label: "Охота вне вольера",
    notice:
      "Проводится только в разрешённые законом периоды. Точные сроки охоты и доступность необходимо уточнять перед бронированием.",
    offers: wildOffers,
  },
];

export const enclosureServices = [
  { id: "accompaniment", name: "Сопровождение", price: "2 000 ₽" },
  { id: "carcass-dressing", name: "Разделка туши", price: "2 000 ₽" },
];

export const huntingConditions = {
  title: "Сроки и условия охоты",
  text: "Некоторые виды охоты проводятся только в установленные сезоны. Периоды охоты, доступность животных, условия сопровождения и окончательную стоимость необходимо подтвердить перед поездкой. Информация о точных сроках будет добавлена после уточнения.",
};
