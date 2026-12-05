import type { Language } from "./types";

/**
 * Pure helpers for the prayer-times bar in the hero.
 *
 * These are kept free of React and of `fetch` so the "which prayer is next"
 * logic can be reasoned about (and tested) on its own — it has more edge cases
 * than it first appears: Sunrise is not a prayer, the day wraps around to
 * tomorrow's Fajr after Isha, and the countdown has to run on the masjid's
 * clock rather than the visitor's.
 */

export const PRAYER_KEYS = [
  "Fajr",
  "Sunrise",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
] as const;

export type PrayerKey = (typeof PRAYER_KEYS)[number];

/**
 * Sunrise is shown in the times bar because it marks the end of Fajr, but it
 * is not a prayer and must never be offered as the "next prayer".
 */
export const NON_PRAYER_KEYS: readonly PrayerKey[] = ["Sunrise"];

export interface PrayerEntry {
  key: PrayerKey;
  /** "HH:MM" on a 24-hour clock, in the masjid's local time. */
  time: string;
}

export interface NextPrayer {
  key: PrayerKey;
  time: string;
  secondsUntil: number;
  /** True when the next prayer is tomorrow's Fajr (i.e. Isha has passed). */
  isTomorrow: boolean;
}

const SECONDS_PER_DAY = 86400;

/**
 * Aladhan returns timings as either "19:48" or "19:48 (EDT)" depending on the
 * endpoint and location, so drop anything after the clock time.
 */
export function parseTiming(raw: string | undefined): string {
  if (!raw) return "";
  const clock = raw.trim().split(" ")[0];
  return /^\d{1,2}:\d{2}$/.test(clock) ? clock : "";
}

/**
 * "6:15 PM", "6 PM", "18:15", "1:00pm" — the same shapes the events sheet
 * accepts. A bare "5:30" is 05:30 on the 24-hour clock, so afternoon iqamah
 * times need a meridiem or 24-hour form.
 */
const CLOCK_PATTERN =
  /^(\d{1,2})(?::(\d{2}))?\s*([AaPp])\.?[Mm]\.?$|^(\d{1,2}):(\d{2})$/;

/** "+10", "+10m", "+10 min" — minutes after the calculated adhan. */
const OFFSET_PATTERN = /^\+\s*(\d{1,3})\s*(?:m|min|mins|minutes)?$/i;

const MAX_IQAMAH_OFFSET_MINUTES = 180;

function formatClock(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600) % 24;
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function clockToSeconds(raw: string): number | null {
  const match = CLOCK_PATTERN.exec(raw.trim());
  if (!match) return null;

  let hours: number;
  let minutes: number;

  if (match[3]) {
    hours = Number(match[1]);
    minutes = Number(match[2] ?? "0");
    if (hours < 1 || hours > 12 || minutes > 59) return null;
    const isPM = match[3].toLowerCase() === "p";
    if (hours === 12) hours = isPM ? 12 : 0;
    else if (isPM) hours += 12;
  } else {
    hours = Number(match[4]);
    minutes = Number(match[5]);
    if (hours > 23 || minutes > 59) return null;
  }

  return hours * 3600 + minutes * 60;
}

/**
 * The congregation time for one prayer, as "HH:MM" on the masjid's clock.
 *
 * `raw` is what the masjid typed: a clock time, or "+" and a number of minutes
 * after `adhanTime`. Blank, unrecognized, or an offset without an adhan time
 * returns null so the tile simply omits the line.
 */
export function resolveIqamah(
  raw: string | undefined,
  adhanTime: string
): string | null {
  const value = (raw || "").trim();
  if (!value) return null;

  const offset = OFFSET_PATTERN.exec(value);
  if (offset) {
    const minutes = Number(offset[1]);
    if (minutes > MAX_IQAMAH_OFFSET_MINUTES) return null;
    const adhan = timeToSeconds(parseTiming(adhanTime));
    if (adhan === null) return null;
    return formatClock((adhan + minutes * 60) % SECONDS_PER_DAY);
  }

  const clock = clockToSeconds(value);
  return clock === null ? null : formatClock(clock);
}

/** Seconds since midnight for an "HH:MM" string, or null if unparseable. */
export function timeToSeconds(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 3600 + minutes * 60;
}

/**
 * Seconds since midnight *in the masjid's timezone*.
 *
 * Prayer times are computed for the masjid's coordinates, so a visitor in
 * another timezone must still see the countdown on the masjid's clock — using
 * the visitor's own clock would be off by the offset between them. Falls back
 * to the visitor's local time when no timezone is known or the runtime rejects
 * the identifier.
 */
export function secondsSinceMidnight(now: Date, timeZone?: string): number {
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hourCycle: "h23",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).formatToParts(now);
      const read = (type: string) =>
        Number(parts.find((part) => part.type === type)?.value ?? NaN);
      const hours = read("hour");
      const minutes = read("minute");
      const seconds = read("second");
      if (![hours, minutes, seconds].some(Number.isNaN)) {
        // Some engines render midnight as hour 24 rather than 0.
        return (hours % 24) * 3600 + minutes * 60 + seconds;
      }
    } catch {
      // Unknown IANA zone — fall through to the visitor's clock.
    }
  }
  return now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
}

/**
 * The next actual prayer after `nowSeconds`, wrapping to tomorrow's Fajr once
 * Isha has passed. `tomorrowFajr` keeps that wrap accurate across the seasons,
 * where Fajr can shift by a minute or more each day; when it is missing we
 * reuse today's Fajr, which is close enough to stay useful.
 */
export function findNextPrayer(
  entries: PrayerEntry[],
  nowSeconds: number,
  tomorrowFajr?: string
): NextPrayer | null {
  const upcoming = entries
    .filter((entry) => !NON_PRAYER_KEYS.includes(entry.key))
    .map((entry) => ({ entry, seconds: timeToSeconds(entry.time) }))
    .filter(
      (candidate): candidate is { entry: PrayerEntry; seconds: number } =>
        candidate.seconds !== null
    );

  if (upcoming.length === 0) return null;

  for (const { entry, seconds } of upcoming) {
    if (seconds > nowSeconds) {
      return {
        key: entry.key,
        time: entry.time,
        secondsUntil: seconds - nowSeconds,
        isTomorrow: false,
      };
    }
  }

  // Every prayer for today has passed — wrap to tomorrow's Fajr.
  const fajrEntry = upcoming.find((candidate) => candidate.entry.key === "Fajr");
  if (!fajrEntry) return null;
  const fajrTime = parseTiming(tomorrowFajr) || fajrEntry.entry.time;
  const fajrSeconds = timeToSeconds(fajrTime) ?? fajrEntry.seconds;

  return {
    key: "Fajr",
    time: fajrTime,
    secondsUntil: SECONDS_PER_DAY - nowSeconds + fajrSeconds,
    isTomorrow: true,
  };
}

export interface PendingIqamah {
  key: PrayerKey;
  /** "HH:MM" on the masjid's clock. */
  iqamah: string;
  secondsUntil: number;
}

/**
 * The prayer whose adhan has been called but whose iqamah has not started,
 * so the countdown can run to the iqamah the way the clock in the masjid does.
 * `iqamahFor` returns the resolved "HH:MM" iqamah for a prayer, or null.
 *
 * An iqamah earlier on the clock than its adhan only counts as crossing
 * midnight (a late Isha) when it is within the offset cap; otherwise it is a
 * typo and is ignored rather than read as tomorrow.
 */
export function findPendingIqamah(
  entries: PrayerEntry[],
  iqamahFor: (key: PrayerKey, adhanTime: string) => string | null,
  nowSeconds: number
): PendingIqamah | null {
  for (const entry of entries) {
    if (NON_PRAYER_KEYS.includes(entry.key)) continue;
    const adhan = timeToSeconds(entry.time);
    const iqamah = iqamahFor(entry.key, entry.time);
    const iqamahSeconds = iqamah ? timeToSeconds(iqamah) : null;
    if (adhan === null || iqamah === null || iqamahSeconds === null) continue;

    let end = iqamahSeconds;
    if (end < adhan) {
      end += SECONDS_PER_DAY;
      if (end - adhan > MAX_IQAMAH_OFFSET_MINUTES * 60) continue;
    }

    // After midnight, the window that opened last night is a day behind.
    for (const now of [nowSeconds, nowSeconds + SECONDS_PER_DAY]) {
      if (now >= adhan && now < end) {
        return { key: entry.key, iqamah, secondsUntil: end - now };
      }
    }
  }
  return null;
}

const UNITS = {
  en: { hour: "h", minute: "m", second: "s" },
  ar: { hour: "س", minute: "د", second: "ث" },
} as const;

/**
 * Formats a countdown, tightening the resolution as the prayer approaches:
 * hours and minutes when far out, minutes and seconds within the hour, and
 * bare seconds in the final minute.
 */
export function formatCountdown(secondsUntil: number, lang: Language): string {
  const units = UNITS[lang] ?? UNITS.en;
  const total = Math.max(0, Math.floor(secondsUntil));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  if (hours > 0) return `${hours}${units.hour} ${minutes}${units.minute}`;
  if (minutes > 0) return `${minutes}${units.minute} ${seconds}${units.second}`;
  return `${seconds}${units.second}`;
}
