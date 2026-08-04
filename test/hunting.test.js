import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

import {
  enclosureServices,
  huntingCategories,
  huntingConditions,
  huntingGallery,
  huntingIntro,
} from "../src/hunting.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("hunting catalog keeps the approved categories and prices", () => {
  assert.deepEqual(huntingCategories.map(({ id, label }) => ({ id, label })), [
    { id: "enclosure", label: "Вольерная охота" },
    { id: "wild", label: "Охота вне вольера" },
  ]);

  const offers = new Map(huntingCategories.flatMap((category) => (
    category.offers.map((offer) => [offer.id, offer])
  )));

  assert.deepEqual(offers.get("spotted-deer-males").rates.map(({ age, price }) => ({ age, price })), [
    { age: "От 7 лет", price: "от 70 000 до 100 000 ₽ + стоимость рогов" },
    { age: "5–6 лет", price: "60 000 ₽" },
    { age: "2–5 лет", price: "50 000 ₽" },
    { age: "До 1–3 лет", price: "35 000 ₽" },
  ]);
  assert.deepEqual(offers.get("spotted-deer-females").rates, [
    { age: "Отбраковка", price: "50 000 ₽" },
    { age: "До 3–4 лет", price: "45 000 ₽" },
  ]);
  assert.equal(offers.get("white-tailed-deer").rates[0].price, "от 80 000 до 100 000 ₽");
  assert.equal(offers.get("red-deer").rates[0].price, "от 200 000 ₽");
  assert.equal(offers.get("fallow-deer-male").rates[0].price, "от 70 000 до 100 000 ₽");

  assert.deepEqual(offers.get("moose-rut").rates.map(({ price }) => price), [
    "80 000 ₽",
    "20 000 ₽",
    "100 000 ₽",
  ]);
  assert.deepEqual(offers.get("bear").rates.map(({ price }) => price), ["70 000 ₽", "100 000 ₽"]);
  assert.equal(offers.get("wild-boar").rates[0].price, "от 15 000 до 30 000 ₽");
  assert.equal(offers.get("duck").rates[0].price, "2 000 ₽");
  assert.equal(offers.get("black-grouse").rates[0].price, "от 5 000 ₽");
});

test("hunting services stay separate from animal rates", () => {
  assert.deepEqual(enclosureServices, [
    { id: "accompaniment", name: "Сопровождение", price: "2 000 ₽" },
    { id: "carcass-dressing", name: "Разделка туши", price: "2 000 ₽" },
  ]);
});

test("hunting copy keeps uncertainty and does not invent calendar dates", () => {
  const copy = [
    huntingIntro,
    huntingConditions.text,
    ...huntingCategories.map((category) => category.notice),
  ].join(" ");

  assert.match(copy, /уточн/iu);
  assert.match(copy, /разрешённые законом периоды/iu);
  assert.doesNotMatch(copy, /январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр/iu);
});

test("hunting data preserves both clarification comments", () => {
  const source = readFileSync(path.join(root, "src", "hunting.js"), "utf8");
  assert.match(source, /TODO: уточнить точные границы возрастных категорий пятнистого оленя\./u);
  assert.match(source, /TODO: уточнить формулировку возрастной категории самок пятнистого оленя\./u);
});

test("hunting carousel uses four local optimized photos", () => {
  assert.equal(huntingGallery.length, 4);
  assert.equal(new Set(huntingGallery.map((photo) => photo.id)).size, 4);

  for (const photo of huntingGallery) {
    assert.ok(photo.alt.length > 20);
    assert.ok(photo.caption.length > 5);
    const assetPaths = [
      `${photo.base}.avif`,
      `${photo.base}.webp`,
      ...photo.avifSrcSet.split(",").map((entry) => entry.trim().split(" ")[0]),
      ...photo.webpSrcSet.split(",").map((entry) => entry.trim().split(" ")[0]),
    ];
    for (const assetPath of assetPaths) {
      assert.equal(existsSync(path.join(root, "public", assetPath.replace(/^\//u, ""))), true, assetPath);
    }
  }
});

test("hunting carousel advances every four seconds without a pause control", () => {
  const sectionSource = readFileSync(path.join(root, "src", "components", "Sections.jsx"), "utf8");
  const carouselSource = readFileSync(path.join(root, "src", "components", "PhotoCarousel.jsx"), "utf8");

  assert.match(sectionSource, /autoplayMs=\{4000\}/u);
  assert.doesNotMatch(carouselSource, /photo-carousel__autoplay/u);
});
