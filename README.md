# Masjid Hub

A free, open-source website template that any masjid can set up in under an hour. Manage events, announcements, volunteer signups, and donations — all powered by a simple Google Sheet. No coding required after initial setup.

<!-- [Live Demo](https://masjidhub-demo.netlify.app) -->

## Features

- **Google Sheets CMS** — Update your site by editing a Google Sheet. No database, no backend, no server.
- **Bilingual (Arabic + English)** — Full RTL support with one-click language toggle
- **Prayer Times** — Auto-fetched daily prayer times via the Aladhan API, with the next prayer highlighted, a live countdown, and the masjid's own iqamah time under each prayer, counted down after each adhan like the clock in the masjid
- **Hijri Calendar** — Current Hijri date displayed prominently
- **Events Calendar** — Monthly calendar view with category filters (prayers, iftars, lectures, fundraisers)
- **Add to Calendar** — One click saves any event to Apple Calendar, Google Calendar, or Outlook
- **Announcements** — Pinned/regular announcements with easy show/hide toggle
- **Donation Campaigns** — Progress bars, goals, and direct links to payment pages
- **Volunteer Signups** — WhatsApp/email links with pre-filled messages (no forms, no data handling)
- **Contact & Location** — Google Maps embed, phone, email, WhatsApp, social links
- **Islamic Design** — Warm green & gold palette with geometric patterns and Amiri Arabic font
- **Fully Static** — Exports as plain HTML/CSS/JS. Deploy anywhere for free.
- **Mobile Responsive** — Looks great on all screen sizes
- **Dark Mode** — Follows the visitor's system preference, with a toggle that remembers their choice
- **Search Engine Ready** — schema.org structured data, sitemap, and robots.txt so Google can show your events as rich results

## Screenshots

<!-- Add screenshots here -->

## How Each Feature Works

This section explains every feature in detail, including how it works under the hood and exactly which Google Sheet fields control it. For the full Google Sheet setup walkthrough, see [`sheets-template/README.md`](./sheets-template/README.md).

---

### Google Sheets CMS

**What it does:** Your Google Sheet is the entire backend — no database, no server, no admin panel. You edit the spreadsheet and your site updates on the next build.

**How it works:** The site reads data from the Google Sheets API v4 at build time (when you deploy). It does **not** fetch live data from the sheet on every page visit. After you edit your Google Sheet, you must trigger a rebuild on Netlify for changes to appear on the live site.

**Google Sheet structure:** Create a single Google Sheet with exactly **4 tabs** (named exactly as shown):

| Tab | Purpose |
|-----|---------|
| `Config` | Masjid name, contact info, social links, coordinates, hero message |
| `Announcements` | News and announcements for your community |
| `Events` | Upcoming events, classes, and programs |
| `Donations` | Fundraising campaigns and donation links |

**Important:** The sheet must be published to the web (**File → Share → Publish to web**) and shared as "Anyone with the link can view" for the API to access it.

---

### Prayer Times

**What it does:** Displays the six daily prayer times (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha) in the hero section, automatically calculated for your masjid's location. The next prayer is called out above the times with a live countdown ("Maghrib 19:48 — in 2h 14m") and highlighted in the row below.

**How it works:** Prayer times are fetched **client-side** (in the visitor's browser) each day from the [Aladhan API](https://aladhan.com/prayer-times-api) using the ISNA calculation method (method=2). The times are based on your masjid's latitude and longitude — **not** the visitor's location. No manual updating is needed; times are always current.

The countdown runs on **your masjid's clock**, not the visitor's, so someone checking the site from another timezone still sees the correct time remaining. Two details worth knowing:

- **Sunrise is never the "next prayer."** It is shown because it marks the end of Fajr, but it is skipped when picking what comes next.
- **After Isha, the countdown rolls over to tomorrow's Fajr** and is labelled `tomorrow`. Tomorrow's timings are fetched alongside today's so the rollover stays accurate as Fajr shifts through the year.

**Google Sheet configuration:** In the **Config** tab, set these rows:

| key | value_en | value_ar |
|-----|----------|----------|
| `masjid_lat` | Your masjid's latitude (e.g., `33.7490`) | _(leave blank)_ |
| `masjid_lng` | Your masjid's longitude (e.g., `-84.3880`) | _(leave blank)_ |

**Iqamah (congregation) times:** Aladhan tells visitors when the prayer window opens. The time the congregation actually stands is the clock on your wall. At most masjids it is a set number of minutes after the adhan, so `+N` is the usual setting: it follows the adhan every day by itself and never needs updating. Add one row per prayer. Leave a row blank to hide that iqamah line.

| key | value_en | value_ar |
|-----|----------|----------|
| `iqamah_fajr` | `+20` or `5:40 AM` | _(leave blank)_ |
| `iqamah_dhuhr` | `+15` or `1:15 PM` | _(leave blank)_ |
| `iqamah_asr` | `+15` or `5:00 PM` | _(leave blank)_ |
| `iqamah_maghrib` | `+10` | _(leave blank)_ |
| `iqamah_isha` | `+15` or `8:30 PM` | _(leave blank)_ |

Two shapes are accepted in `value_en`:

- A clock time, written the same way as an event time: `1:15 PM`, `1 PM`, or `13:15`. A bare `5:30` is read as 05:30, so afternoon times need `PM` or 24-hour form.
- Minutes after the adhan, written with a plus: `+10` means ten minutes after the calculated time. This suits Maghrib, which always follows sunset. The offset is capped at 180 minutes.

The iqamah line is shown under that prayer in the hero, in 24-hour form, and is labelled "Iqamah" / "الإقامة". Between the adhan and the iqamah, the next-prayer callout switches to "Iqamah" and counts down to it, then moves on to the next prayer. A `+N` iqamah is worked out in the visitor's browser from that day's adhan, so it is always current. A fixed clock time changes when you edit the sheet, on the next rebuild.

You can also set a timezone in `masjid.config.ts`:

```ts
TIMEZONE: "America/New_York",  // IANA timezone string
```

This is only a **fallback**. The Aladhan API reports the timezone for the coordinates you gave it, and that value is preferred because it is derived from your actual location — `TIMEZONE` is used only if the API omits it. You do not need to change it for the countdown to be correct.

**How to find your coordinates:** Search your masjid on Google Maps, right-click the pin, and copy the latitude/longitude values.

---

### Hijri Date

**What it does:** Displays the current Islamic (Hijri) date in the hero section badge, e.g., "8 Ramadan 1447 AH".

**How it works:** Calculated entirely client-side using the browser's built-in `Intl.DateTimeFormat` API with the `islamic-umalqura` calendar. Switches between English and Arabic formatting based on the current language. No configuration needed — it works automatically.

---

### Hero Section

**What it does:** The top banner of the site displaying your masjid name, a welcome message, the Hijri date badge, and the daily prayer times strip.

**Google Sheet configuration:** In the **Config** tab:

| key | value_en | value_ar |
|-----|----------|----------|
| `masjid_name` | Your Masjid Name | اسم المسجد |
| `masjid_tagline` | Your tagline | الشعار |
| `hero_message` | Welcome to our community | مرحباً بكم في مجتمعنا |
| `jummah_time` | `1:00 PM` | `١:٠٠ ظهراً` |

---

### Announcements

**What it does:** Displays news cards for your community. Announcements can be pinned to appear first with a highlighted badge, or hidden without deleting them.

**How it works:** Only announcements with `is_active` set to `TRUE` are shown. Pinned announcements (`is_pinned: TRUE`) are sorted to the top and displayed with a gold "Pinned" badge and a highlighted card border. All text supports bilingual content — if an Arabic translation is missing, the English version is used as a fallback.

**Google Sheet configuration:** In the **Announcements** tab, use these columns:

| Column | Required | Description |
|--------|----------|-------------|
| `id` | Yes | Unique number (1, 2, 3, ...) |
| `date` | Yes | Date in `YYYY-MM-DD` format (e.g., `2025-03-15`) |
| `title_en` | Yes | Announcement title in English |
| `title_ar` | No | Announcement title in Arabic |
| `body_en` | Yes | Full announcement text in English |
| `body_ar` | No | Full announcement text in Arabic |
| `is_pinned` | Yes | `TRUE` to pin to the top, `FALSE` for normal |
| `is_active` | Yes | `TRUE` to show, `FALSE` to hide |

**Tips:**
- To hide an old announcement, set `is_active` to `FALSE` instead of deleting the row
- Only one or two announcements should be pinned at a time for best visual results
- The date is displayed in localized format (e.g., "March 15, 2025" in English, "١٥ مارس ٢٠٢٥" in Arabic)

---

### Events & Calendar

**What it does:** Shows a monthly calendar view alongside a filterable list of upcoming events. Events can be filtered by category (prayers, iftars, lectures, fundraisers).

**How it works:** The calendar highlights days that have events with a colored dot. Only **future events** are displayed — past events are automatically hidden based on today's date. Events are filterable by category using tabs above the list. Each event card shows the date, time, location, description, and category badge.

**Google Sheet configuration:** In the **Events** tab, use these columns:

| Column | Required | Description |
|--------|----------|-------------|
| `id` | Yes | Unique number (1, 2, 3, ...) |
| `date` | Yes | Date in `YYYY-MM-DD` format (e.g., `2025-04-01`) |
| `time` | Yes | Time as text (e.g., `7:30 PM` or `٧:٣٠ مساءً`) |
| `title_en` | Yes | Event title in English |
| `title_ar` | No | Event title in Arabic |
| `description_en` | Yes | Event description in English |
| `description_ar` | No | Event description in Arabic |
| `location_en` | No | Location in English (e.g., "Main Hall") |
| `location_ar` | No | Location in Arabic |
| `category` | Yes | One of: `prayer`, `iftar`, `lecture`, `fundraiser`, `other` |
| `volunteer_needed` | Yes | `TRUE` or `FALSE` (see Volunteer Signups below) |
| `volunteer_contact` | No | WhatsApp link or email (see Volunteer Signups below) |

**Add to Calendar:** Every event card carries an **Add to Calendar** button that generates a standard `.ics` file in the visitor's browser — nothing is uploaded, and no server is involved. It imports into Apple Calendar, Google Calendar, Outlook, and anything else that reads iCalendar.

- The `time` column is parsed from the shapes people actually type: `7:30 PM`, `7 PM`, `19:30`. If it is blank or unrecognized, the event is saved as an **all-day** entry rather than being skipped.
- Events are saved with a *floating* time — 6:15pm means 6:15pm where the masjid is, no matter which timezone the visitor imports it from.
- Since the sheet has no end-time column, events are given a **1 hour** duration.
- Each file uses a stable identifier, so re-importing an event updates the existing entry instead of creating a duplicate.

**Tips:**
- Past events disappear automatically — no need to delete old rows
- The calendar navigates month-by-month and shows dots on days with events
- If `category` doesn't match one of the five values above, the event won't appear in filtered views

---

### Volunteer Signups

**What it does:** Adds a "Volunteer" button to events that need volunteers. The button opens WhatsApp or email with a pre-filled message — no forms, no data collection, no privacy concerns.

**How it works:** When `volunteer_needed` is `TRUE` on an event, a green "Volunteer" button appears on the event card. When clicked, the button:

1. Checks the event's `volunteer_contact` column first
2. If it's a WhatsApp link (starts with `https://wa.me`), opens WhatsApp with a pre-filled message like _"I'd like to volunteer for [Event Name]"_
3. If it's an email address (contains `@`), opens a `mailto:` link with a pre-filled subject and body
4. If `volunteer_contact` is empty, falls back to the global `whatsapp_number` from the Config tab
5. If that's also empty, falls back to the global `volunteer_email` from the Config tab

The pre-filled message is automatically translated based on the current language (English or Arabic).

**Google Sheet configuration:** On each event row in the **Events** tab:

| Column | Value |
|--------|-------|
| `volunteer_needed` | `TRUE` to show the volunteer button |
| `volunteer_contact` | A WhatsApp link like `https://wa.me/15551234567`, an email like `volunteers@yourmasjid.org`, or leave blank to use the global fallback |

Global fallbacks in the **Config** tab:

| key | value_en |
|-----|----------|
| `whatsapp_number` | `15551234567` (digits only, with country code, no + or spaces) |
| `volunteer_email` | `volunteer@yourmasjid.org` |

---

### Donation Campaigns

**What it does:** Displays fundraising campaign cards with optional progress bars and "Donate Now" buttons that link to your external payment page.

**How it works:** Each active donation campaign is shown as a card. The "Donate Now" button opens your external payment link (PayPal, bank page, GoFundMe, etc.) in a new tab — **no payment processing happens on the site itself**. If a `goal_amount` is set (greater than 0), a progress bar shows `current_amount / goal_amount`. If `goal_amount` is `0`, the campaign displays as an open-ended donation with no progress bar. You manually update `current_amount` in the sheet as donations come in.

**Google Sheet configuration:** In the **Donations** tab, use these columns:

| Column | Required | Description |
|--------|----------|-------------|
| `id` | Yes | Unique number (1, 2, 3, ...) |
| `title_en` | Yes | Campaign title in English |
| `title_ar` | No | Campaign title in Arabic |
| `description_en` | Yes | Campaign description in English |
| `description_ar` | No | Campaign description in Arabic |
| `goal_amount` | Yes | Target amount as a number (e.g., `50000`). Set to `0` for open-ended donations (no progress bar). |
| `current_amount` | Yes | Amount raised so far (e.g., `12500`). Update this manually as donations come in. |
| `currency` | Yes | Three-letter currency code (e.g., `USD`, `GBP`, `SAR`, `AED`) |
| `donate_link` | Yes | Full URL to your payment page (e.g., `https://www.paypal.com/donate?hosted_button_id=XXXXX`) |
| `is_active` | Yes | `TRUE` to show, `FALSE` to hide |

**Tips:**
- Amounts are formatted with the currency symbol automatically (e.g., `$50,000`)
- The progress bar caps at 100% even if `current_amount` exceeds `goal_amount`
- Set `is_active` to `FALSE` to hide completed campaigns instead of deleting the row

---

### Contact & Location

**What it does:** Shows your masjid's contact information, a WhatsApp button, social media links, and an embedded Google Map.

**How it works:** All contact info is pulled from the Config tab. The Google Maps embed uses an iframe with the URL you provide. Social media icons only appear if you provide a URL — leave the value blank to hide any icon.

**Google Sheet configuration:** In the **Config** tab, set these rows:

| key | value_en | value_ar |
|-----|----------|----------|
| `address` | `123 Main St, City, State 12345` | `العنوان بالعربية` |
| `phone` | `+1 (555) 123-4567` | `+1 (555) 123-4567` |
| `email` | `info@yourmasjid.org` | `info@yourmasjid.org` |
| `whatsapp_number` | `15551234567` | `15551234567` |
| `google_maps_embed_url` | Your embed URL (see below) | _(leave blank)_ |
| `facebook_url` | `https://facebook.com/yourmasjid` | _(leave blank)_ |
| `instagram_url` | `https://instagram.com/yourmasjid` | _(leave blank)_ |
| `twitter_url` | _(leave blank to hide)_ | _(leave blank)_ |
| `youtube_url` | _(leave blank to hide)_ | _(leave blank)_ |

**How to get a Google Maps embed URL:**
1. Go to [Google Maps](https://maps.google.com) and search for your masjid
2. Click **Share → Embed a map**
3. Copy the `src="..."` URL from the iframe code (the URL only, not the full HTML)

---

### Bilingual Support (Arabic + English)

**What it does:** One-click language toggle in the navbar switches the entire site between English and Arabic, including full right-to-left (RTL) layout support.

**How it works:** A language toggle button in the navbar switches between English ("EN") and Arabic ("عربي"). When Arabic is selected:
- The entire page layout flips to right-to-left (RTL)
- All content fields switch to their `_ar` column values
- UI labels (buttons, headings, filters) switch to Arabic translations
- Prayer time names switch to Arabic
- Dates display in Arabic format with Arabic numerals

If an Arabic translation is missing for any content field, the English value is used as a fallback.

**Google Sheet configuration:** Every content column comes in pairs:
- `title_en` / `title_ar`
- `body_en` / `body_ar`
- `description_en` / `description_ar`
- `location_en` / `location_ar`

Arabic columns are **optional** — if you only need English, you can leave all `_ar` columns blank and the site will work fine in English only.

**Default language:** Set in `masjid.config.ts`:

```ts
DEFAULT_LANGUAGE: "en",  // "en" for English, "ar" for Arabic
```

---

### Dark Mode

**What it does:** The site follows the visitor's system light/dark preference on first visit, and the moon/sun button in the navbar switches themes. The choice is remembered in that browser.

**How it works:** Colors are defined as semantic CSS variables in `src/app/globals.css` (`--c-canvas`, `--c-surface`, `--c-content`, `--c-brand`, and so on) and exposed to Tailwind as utility names like `bg-surface` and `text-muted`. A single `.dark` block re-points those variables, so components never name a light or dark color directly.

A small inline script in `src/app/layout.tsx` applies the stored theme before the first paint, so a dark-mode visitor never sees a white flash on load.

**Customizing:** Edit the two blocks in `globals.css` — `:root` for light, `.dark` for dark. When adding your own markup, prefer the semantic utilities (`bg-surface`, `bg-canvas`, `text-content`, `text-muted`, `border-line`, `text-brand`) over raw palette classes like `bg-white`, or it will not follow the theme.

---

### Search Engine Optimization

**What it does:** Search engines get a machine-readable description of your masjid and its upcoming events, which is what allows Google to show events with their dates and locations directly in search results.

**How it works:** The homepage embeds [schema.org](https://schema.org) JSON-LD describing a `Mosque` (name, address, coordinates, phone, email, social profiles) and an `Event` for each upcoming event. It is rendered at build time by a server component, so crawlers see it without running JavaScript. Past events are excluded — Google flags structured data for events that have already happened.

`sitemap.xml` and `robots.txt` are generated during the build from `src/app/sitemap.ts` and `src/app/robots.ts`.

**Configuration:** All three need to know your public URL. On Netlify there is nothing to do: the build reads the `URL` variable that Netlify sets automatically (your custom domain once you add one). On other hosts, set it in your deploy environment:

```bash
NEXT_PUBLIC_SITE_URL=https://your-masjid.org
```

Or edit the `SITE_URL` fallback in `masjid.config.ts`. Until you set it, the structured data and sitemap point at the placeholder `https://example.org`, and search engines will not index the site correctly.

**Verifying:** After deploying, paste your URL into Google's [Rich Results Test](https://search.google.com/test/rich-results) to confirm the events are picked up.

---

## Prerequisites

- [Node.js](https://nodejs.org) 18 or later
- A Google account (for Google Sheets + API key)
- A [Netlify](https://netlify.com) account (free tier) for hosting

## Quick Start

### 1. Copy the Google Sheet Template

Follow the step-by-step guide in [`sheets-template/README.md`](./sheets-template/README.md) to:
- Create a Google Sheet with 4 tabs (Config, Announcements, Events, Donations)
- Publish the sheet and get an API key
- Fill in your masjid's information

### 2. Clone and Configure

```bash
git clone https://github.com/sohaibt/MasjidHub.git
cd MasjidHub
npm install
```

Copy the environment file and add your Google Sheets credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SHEETS_API_KEY=your_google_sheets_api_key
NEXT_PUBLIC_SHEETS_ID=your_google_sheet_id
```

### 3. Customize (Optional)

Edit `masjid.config.ts` to set:
- Default language (`en` or `ar`)
- Masjid coordinates (for prayer times)
- Timezone

Edit `tailwind.config.ts` to change colors if desired.

### 4. Build and Preview

```bash
npm run dev        # Local development at http://localhost:3000
npm run build      # Build static export to /out folder
```

### 5. Deploy to Netlify

**Option A: Drag & Drop (easiest)**
1. Run `npm run build`
2. Go to [Netlify Drop](https://app.netlify.com/drop)
3. Drag the `/out` folder onto the page
4. Your site is live!

**Option B: Git-based deploy**
1. Push your repo to GitHub
2. Connect it to Netlify
3. Set build command: `npm run build`
4. Set publish directory: `out`
5. Add environment variables in Netlify dashboard

## Updating Your Site Content

1. Edit your Google Sheet (add events, announcements, update donation amounts, etc.)
2. Trigger a rebuild on Netlify:
   - Manual: Click **"Trigger deploy"** in Netlify dashboard
   - Automatic: Set up a [build hook](https://docs.netlify.com/configure-builds/build-hooks/) with a daily cron job

## Customizing Colors

The brand palette lives in `tailwind.config.ts`:

| Color | Default | Purpose |
|-------|---------|---------|
| Primary | `#1B5E20` (Deep Green) | Main brand color |
| Accent | `#C9A84C` (Warm Gold) | Highlights and CTAs |
| Background | `#FAF7F2` (Warm Off-White) | Page background |

Anything that has to change between light and dark is a **semantic token** instead, defined as a CSS variable in `src/app/globals.css` and used through Tailwind by name:

| Utility | Meaning |
|---------|---------|
| `bg-canvas` | Page background |
| `bg-surface` | Cards, navbar — raised above the canvas |
| `bg-surfaceAlt` | Subtle fills and hover states |
| `border-line` | Borders and dividers |
| `text-content` | Body text |
| `text-muted` / `text-faint` | Secondary and tertiary text |
| `text-brand` | Brand color as text, readable on either canvas |
| `bg-brandSolid` | Solid brand fill that carries white text |
| `bg-brandSoft` | Tinted brand fill |

Change a token once in `globals.css` and it updates everywhere in both themes.

## Project Structure

```
MasjidHub/
├── masjid.config.ts          # Site configuration
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout + no-flash theme script
│   │   ├── page.tsx           # Main page (server component) + JSON-LD
│   │   ├── sitemap.ts         # Generates sitemap.xml at build time
│   │   ├── robots.ts          # Generates robots.txt at build time
│   │   └── globals.css        # Global styles, theme tokens, Islamic pattern
│   ├── components/
│   │   ├── MasjidHubApp.tsx   # Main client component
│   │   ├── CrescentLogo.tsx   # SVG crescent + star logo
│   │   ├── ui/                # Reusable UI components
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   └── progress.tsx
│   │   └── sections/          # Page sections
│   │       ├── Navbar.tsx
│   │       ├── HeroSection.tsx
│   │       ├── AnnouncementsSection.tsx
│   │       ├── EventsSection.tsx
│   │       ├── DonationsSection.tsx
│   │       ├── ContactSection.tsx
│   │       └── Footer.tsx
│   └── lib/
│       ├── sheets.ts          # Google Sheets API integration
│       ├── i18n.ts            # Translations (EN + AR)
│       ├── types.ts           # TypeScript types
│       ├── get-data.ts        # Data fetching with demo fallback
│       ├── demo-data.ts       # Demo data for development
│       ├── prayer-times.ts    # Next-prayer + countdown logic
│       ├── event-time.ts      # Parses sheet date/time values
│       ├── ics.ts             # Builds .ics calendar files in-browser
│       ├── structured-data.ts # schema.org JSON-LD builder
│       ├── language-context.tsx # Language/RTL context provider
│       ├── theme-context.tsx  # Light/dark theme provider
│       └── utils.ts           # Utility functions
├── sheets-template/
│   ├── sheet-data.json        # Example sheet data structure
│   └── README.md              # Google Sheet setup guide
├── .env.example               # Environment variables template
└── tailwind.config.ts         # Tailwind + design tokens
```

## Tech Stack

- **Next.js 14** — Static site generation with `output: 'export'`
- **Tailwind CSS** — Utility-first styling with RTL support
- **shadcn/ui** — Accessible UI components
- **Google Sheets API v4** — Content management via spreadsheet
- **Aladhan API** — Prayer times
- **Lucide Icons** — Beautiful open-source icons

## Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Ideas for Contributions

- Additional language support (Urdu, Turkish, Malay, etc.)
- Dark mode
- More prayer time calculation methods
- Improved accessibility
- Additional donation platform integrations

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## بالعربية

**Masjid Hub** هو قالب موقع إلكتروني مجاني ومفتوح المصدر يمكن لأي مسجد إعداده في أقل من ساعة. يدير الفعاليات والإعلانات وتسجيل المتطوعين والتبرعات — كل ذلك من خلال جدول بيانات Google بسيط.

### المميزات

- إدارة المحتوى عبر Google Sheets — لا حاجة لقاعدة بيانات أو خادم
- دعم كامل للغة العربية مع واجهة RTL
- مواقيت الصلاة اليومية تلقائياً
- التاريخ الهجري
- تقويم الفعاليات مع تصنيفات
- حملات التبرعات مع شريط التقدم
- تسجيل المتطوعين عبر واتساب
- تصميم إسلامي دافئ

للبدء، اتبع تعليمات الإعداد أعلاه أو راجع دليل إعداد Google Sheet في مجلد `sheets-template`.
