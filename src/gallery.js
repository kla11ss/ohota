const liveImage = (stem) => `/images/live/${stem}`;
const liveThumbnail = (stem) => `/images/live/thumbs/${stem}.webp`;
const accommodationImage = (stem) => `/images/stays/${stem}`;

export const sitePhotos = {
  heroDesktop: liveImage("IMG_0672-hero-2400x1600"),
  heroMobile: liveImage("IMG_0677-forest-trail-mobile-2400x1800"),
  heroHunting: liveImage("IMG_0592-hunting-grounds-1600x1067"),
  heroFishing: liveImage("IMG_0609-lake-pier-1600x1067"),
  heroStay: accommodationImage("guesthouse-exterior-main-1600"),
  directionHunting: liveImage("IMG_0674-hunting-tower-wide-1600x1067"),
  directionFishing: liveImage("IMG_0613-lake-secondary-1600x1067"),
  directionStay: accommodationImage("cottage-exterior-main-1600"),
  directionNature: liveImage("IMG_0677-forest-trail-mobile-2400x1800"),
  territoryDesktop: liveImage("IMG_0613-lake-territory-2400x1600"),
  territoryMobile: liveImage("IMG_0617-pier-portrait-1000x1250"),
  hunting: liveImage("IMG_0666-deer-herd-card-1000x1250"),
  nature: liveImage("IMG_0607-lake-steps-card-1000x1250"),
  stay: accommodationImage("guesthouse-exterior-main-1600"),
  contact: accommodationImage("guesthouse-exterior-main-1600"),
};

const rawGalleryImages = [
  {
    id: "deer-water",
    stem: "IMG_0672-hero-2400x1600",
    caption: "Олени у воды",
    alt: "Олени в лесном водоёме в вечернем свете",
  },
  {
    id: "meadow",
    stem: "IMG_0570-meadow-gallery-1600x1200",
    caption: "Открытая территория в вольере",
    alt: "Луг у кромки смешанного леса под облачным небом",
  },
  {
    id: "roe-deer-meadow",
    stem: "IMG_0573-roe-deer-meadow-1800",
    caption: "Косуля на лесной опушке",
    alt: "Косуля в высокой траве у берёзового леса",
  },
  {
    id: "deer-birch-grove",
    stem: "IMG_0578-deer-birch-grove-1800",
    caption: "Олени в берёзовой роще",
    alt: "Стадо оленей проходит между берёзами на зелёной поляне",
  },
  {
    id: "deer-young-birches",
    stem: "IMG_0583-deer-young-birches-1800",
    caption: "Стадо среди молодых берёз",
    alt: "Большое стадо оленей среди молодых берёз",
  },
  {
    id: "deer-watering-ground",
    stem: "IMG_0586-deer-watering-ground-1800",
    caption: "Олени у лесного водопоя",
    alt: "Стадо оленей проходит вдоль лесного водопоя",
  },
  {
    id: "deer-open-grounds",
    stem: "IMG_0590-deer-open-grounds-1800",
    caption: "Стадо на открытой территории",
    alt: "Стадо оленей на просторной поляне под облачным небом",
  },
  {
    id: "deer-herd",
    stem: "IMG_0592-hunting-grounds-1600x1067",
    caption: "Стадо у лесной опушки",
    alt: "Стадо оленей вдоль кромки леса",
  },
  {
    id: "water-steps",
    stem: "IMG_0607-lake-steps-card-1000x1250",
    caption: "Спуск к воде",
    alt: "Лесная лестница, ведущая к берегу водоёма",
  },
  {
    id: "pier",
    stem: "IMG_0613-lake-territory-2400x1600",
    caption: "Водоём у причала",
    alt: "Деревянный причал у широкого водоёма",
  },
  {
    id: "lake-pier",
    stem: "IMG_0609-lake-pier-1600x1067",
    caption: "Вода у деревянного настила",
    alt: "Спокойный водоём у деревянного настила",
  },
  {
    id: "open-lake",
    stem: "IMG_0618-open-lake-1800",
    caption: "Вода и облака",
    alt: "Широкий водоём под выразительным облачным небом",
  },
  {
    id: "deer-evening-field",
    stem: "IMG_0664-deer-evening-field-1800",
    caption: "Олень на вечернем поле",
    alt: "Олень стоит на поле у леса в вечернем свете",
  },
  {
    id: "deer-hill",
    stem: "IMG_0666-deer-herd-card-1000x1250",
    caption: "Стадо на дальнем склоне",
    alt: "Стадо оленей на дальнем склоне среди высокой травы",
  },
  {
    id: "forest-pond",
    stem: "IMG_0668-deer-forest-pond-1800",
    caption: "Олени в лесном водоёме",
    alt: "Олени стоят в лесном водоёме среди золотистой травы",
  },
  {
    id: "hunting-tower",
    stem: "IMG_0674-hunting-tower-wide-1600x1067",
    caption: "Наблюдательная вышка",
    alt: "Деревянная вышка на поляне у берёзового леса",
  },
  {
    id: "forest-route",
    stem: "IMG_0676-forest-route-1200x1600",
    caption: "Лесной маршрут",
    alt: "Колейная дорога среди густого леса",
  },
];

export const galleryImages = rawGalleryImages.map((image, index) => ({
  ...image,
  index,
  base: liveImage(image.stem),
  thumbnail: liveThumbnail(image.stem),
}));

const previewIds = ["deer-water", "pier", "forest-route", "deer-herd", "deer-evening-field", "meadow"];
const galleryById = new Map(galleryImages.map((image) => [image.id, image]));

export const galleryPreviewImages = previewIds.map((id) => galleryById.get(id));
