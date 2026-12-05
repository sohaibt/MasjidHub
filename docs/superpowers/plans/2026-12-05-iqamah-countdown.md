# Iqamah Countdown Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Between a prayer's adhan and its iqamah, the hero callout counts down to the iqamah.

**Architecture:** One pure helper in `src/lib/prayer-times.ts` decides whether an iqamah is pending; `HeroSection` switches the callout to it when it is. Demo data and docs move to `+N` offsets.

**Tech Stack:** Next.js 14 static export, TypeScript, Node 24 type stripping for the check script.

**Spec:** `docs/superpowers/specs/2026-12-05-iqamah-countdown-design.md`

## Global Constraints

- No new dependencies.
- Reuse the existing `hero_iqamah` string ("Iqamah" / "الإقامة"); times keep `dir="ltr"`.
- Sunrise never has an iqamah phase.

## Review Focus

- Isha iqamah crossing midnight (Isha 23:55, `+15` → 00:10): at 00:05 the countdown shows 5m for Isha, not Fajr in 5h.
- Fixed-clock iqamah set before its adhan (typo): ignored, normal next-prayer countdown.
- Exactly at the adhan second: iqamah phase starts. Exactly at the iqamah second: phase ends.
- Prayer with no iqamah configured: no phase; behaves as today.
- Visitor in another timezone: uses the same masjid-clock `nowSeconds` as today (no new clock logic).

---

### Task 1: `findPendingIqamah` helper + check script

**Files:**
- Modify: `src/lib/prayer-times.ts`
- Create: `scripts/check-prayer-times.mjs`
- Modify: `package.json` (add `"test": "node scripts/check-prayer-times.mjs"`)

**Interfaces:**
- Produces: `findPendingIqamah(entries: PrayerEntry[], iqamahFor: (key: PrayerKey, adhan: string) => string | null, nowSeconds: number): PendingIqamah | null` where `PendingIqamah = { key: PrayerKey; iqamah: string; secondsUntil: number }`.

- [ ] **Step 1: Write the checks** (`node:assert/strict`, importing `../src/lib/prayer-times.ts`): entries Fajr 05:44, Sunrise 07:04, Dhuhr 11:49, Isha 23:55; iqamah `+20`/`+15`/`+15`.
  - now 05:50 → `{key:"Fajr", iqamah:"06:04", secondsUntil:840}`
  - now 06:04:00 → null; now 05:44:00 → Fajr, 1200s
  - now 23:58 → Isha, iqamah "00:10", 720s; now 00:05 → Isha, 300s
  - Sunrise with `+5` configured, now 07:06 → null
  - Dhuhr fixed "11:00" (before adhan), now 11:50 → null
  - no iqamah configured → null
- [ ] **Step 2: Run `npm test`** — expect failure: `findPendingIqamah` is not exported.
- [ ] **Step 3: Implement.** Skip `NON_PRAYER_KEYS`. For each prayer: adhan `a`, iqamah `q` (seconds). If `q < a` treat as next day only when the gap is ≤ 180 min (`q + 86400 - a <= 10800`), else skip. Pending when `a <= now < q`, also testing `now + 86400` for the after-midnight case.
- [ ] **Step 4: Run `npm test`** — expect "all prayer-time checks passed".
- [ ] **Step 5: Commit.**

### Task 2: Callout + demo + docs

**Files:**
- Modify: `src/components/sections/HeroSection.tsx` (callout lines ~181-272, tile highlight ~292)
- Modify: `src/lib/demo-data.ts` (iqamah_dhuhr `+15`, iqamah_asr `+15`), `sheets-template/sheet-data.json`, `sheets-template/README.md`, `README.md`

**Interfaces:**
- Consumes: `findPendingIqamah` from Task 1, `resolveIqamah`, `iqamahRaw`.

- [ ] **Step 1:** When `findPendingIqamah` returns a value, the callout label is `t("hero_iqamah")`, then prayer name, iqamah time, and `hero_prayer_in` with `formatCountdown`; the pending prayer's tile is highlighted. Otherwise current behaviour.
- [ ] **Step 2:** Demo and template use `+N` for all five prayers; READMEs say `+N` is the normal case, updates daily by itself, and drives the countdown.
- [ ] **Step 3:** `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build` all clean; check in a browser with a mocked clock inside an iqamah window.
- [ ] **Step 4: Commit.**
