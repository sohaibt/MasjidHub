// Self-check for event/program category labels and badge helpers.
import assert from "node:assert/strict";
import {
  getCategoryBadgeVariant,
  getCategoryLabel,
  getProgramCategoryBadgeVariant,
  getProgramCategoryLabel,
} from "../src/lib/i18n.ts";

assert.equal(getCategoryLabel("prayer", "en"), "Prayer");
assert.equal(getCategoryLabel("class", "en"), "Class");
assert.equal(getCategoryLabel("youth", "ar"), "شباب");
assert.equal(getCategoryLabel("community", "en"), "Community");
assert.equal(getCategoryBadgeVariant("class"), "class");
assert.equal(getCategoryBadgeVariant("youth"), "youth");
assert.equal(getCategoryBadgeVariant("community"), "community");
assert.equal(getCategoryBadgeVariant("unknown"), "other");

assert.equal(getProgramCategoryLabel("quran", "en"), "Quran");
assert.equal(getProgramCategoryLabel("hadith", "ar"), "حديث");
assert.equal(getProgramCategoryLabel("arabic", "en"), "Arabic");
assert.equal(getProgramCategoryLabel("youth", "en"), "Youth");
assert.equal(getProgramCategoryLabel("ramadan", "ar"), "رمضان");
assert.equal(getProgramCategoryLabel("other", "en"), "Program");
assert.equal(getProgramCategoryBadgeVariant("quran"), "quran");
assert.equal(getProgramCategoryBadgeVariant("ramadan"), "ramadan");
assert.equal(getProgramCategoryBadgeVariant("nope"), "other");

console.log("all category checks passed");
