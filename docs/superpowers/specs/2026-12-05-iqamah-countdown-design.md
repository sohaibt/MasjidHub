# Iqamah countdown — short design

**Why.** Iqamah at a masjid is a fixed number of minutes after the adhan, and
the clock on the wall counts those minutes down. The site already computes
iqamah from `+N` offsets, but its countdown only targets the next adhan: the
moment Isha's adhan is called it jumps to "Fajr in 9h", which is not what the
congregation looks at.

**Goal.** Between a prayer's adhan and its iqamah, the callout counts down to
the iqamah. At the iqamah time it moves on to the next prayer as today.

**Non-goals.** No integration with MAWAQIT, Masjidal or wall clocks (no
official APIs; offsets already follow the daily adhan). No rounding rules. No
"prayer in progress" state after iqamah.

**Approaches.**
- A (picked): add an iqamah phase to the countdown, and make the demo use `+N`
  for all five prayers so new admins copy the right habit.
- B: docs and demo only. Rejected: the site would still not behave like the
  masjid clock.

**Design.**
- New pure helper in `src/lib/prayer-times.ts`: given today's entries, each
  prayer's resolved iqamah and the current second, return the prayer whose
  adhan has passed and whose iqamah has not (with seconds until iqamah), else
  null. Handles an Isha iqamah that crosses midnight. A fixed-clock iqamah
  works the same way; one set before its adhan is ignored.
- `HeroSection`: when that helper returns a prayer, the callout reads
  `Iqamah · Isha · 18:09 · in 11m 42s` and that prayer's tile stays
  highlighted. Otherwise unchanged. Reuses the existing "Iqamah" string.
- Demo data and sheet template: all five prayers use `+N`; README says `+N`
  is the normal case and updates daily on its own.
- A small assert-based check script, run with `npm test` (Node strips the
  TypeScript types; no new dependency).
