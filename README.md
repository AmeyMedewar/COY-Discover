# Coy — Discover

Coy is a mobile-first dating discovery demo built with Next.js, React, TypeScript, Motion, and Lucide icons. Users can browse a local profile feed, pass or like profiles, create matches, and view matched profiles.

## App Preview

### Home

![Coy Home page](docs/screenshots/home.png)

The Home page contains the Add a Crush action and available free-crush slots.

### Discover

![Coy Discover page](docs/screenshots/discover-empty.png)

The Discover page is the swipe feed. Use the buttons or drag a profile card left or right.

### Matches

![Coy Matches page](docs/screenshots/matches.png)

The Matches page displays profiles that have mutually matched under the demo match rules.

> Screenshots show the app at a mobile viewport. Files are stored in `docs/screenshots`.

## Features

- Three-tab interface: Home, Discover, and Matches
- 40 preconfigured dummy dating profiles
- Swipe gestures for Like and Pass
- Like and cross action buttons
- Automatic match pop-up for seeded matches
- Local swipe-history persistence
- Derived Matches page
- Responsive mobile layout
- Loading and empty states
- Local API routes for feed, swipes, and matches

## Technology

- Next.js 16 App Router
- React 19
- TypeScript
- Motion for card and modal animations
- Lucide React icons
- Local JSON-file persistence

## Prerequisites

Install the following before running the project:

- Node.js 20 or newer
- npm 10 or newer

Verify your environment:

```bash
node --version
npm --version
```

## Setup

### 1. Open the project

```bash
cd "path/to/coy-discover"
```

If you cloned the repository:

```bash
git clone <repository-url>
cd coy-discover
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open:

- [http://localhost:3000](http://localhost:3000)
- [http://localhost:3001](http://localhost:3001) if port 3000 is already occupied

The terminal will print the active URL.

### 4. Build for production

```bash
npm run build
npm run start
```

## Using the App

### Home

Use the bottom navigation to open Home. The page contains:

- **Add a crush** — opens the crush-list interaction
- **Free slot** — available crush slots
- **Home, Discover, Matches** — primary navigation

### Discover

Use the **Discover** tab to view profiles.

You can:

1. Click the pink heart to Like a profile.
2. Click the cross to Pass a profile.
3. Drag a card right to Like.
4. Drag a card left to Pass.

When the list is exhausted, the app shows **You're all caught up**.

Liking one of the profiles marked as a seeded match opens a match dialog.

### Matches

Use the **Matches** tab to see profiles that satisfy the current demo matching rule:

- The profile was Liked.
- The profile is included in the seeded-match list.

If no matches exist, the app displays an empty state.

## Available Commands

```bash
npm run dev       # Start development mode
npm run build     # Compile the production build
npm run start     # Run the production build
npm run lint      # Run ESLint
```

## Project Structure

```text
coy-discover/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Application entry
│   │   ├── DiscoverOnly.tsx      # Screens, navigation, swipe UI
│   │   ├── globals.css           # Global and responsive styles
│   │   └── api/
│   │       ├── feed/route.ts     # Returns unswiped profiles
│   │       ├── swipe/route.ts    # Records swipe actions
│   │       └── matches/route.ts  # Returns derived matches
│   └── lib/
│       ├── data.ts               # Dummy profiles and seeded matches
│       └── store.ts              # Local JSON persistence
├── docs/screenshots/             # README screenshots
├── package.json
└── README.md
```

## Data and Persistence

### Static profile data

Profile names, ages, photos, bios, cities, interests, and seeded-match IDs are generated in `src/lib/data.ts`. These values are recreated whenever the application starts and do not require a database.

### Swipe history

Swipe actions are stored locally at:

```text
.data/store.json
```

Example:

```json
{
  "swipes": [
    {
      "profileId": "profile-1",
      "direction": "like"
    }
  ]
}
```

### Matches

This demo does not keep a separate Matches table or array. `/api/matches` derives matches from swipe history and `seededLikes` in `src/lib/data.ts`.

A profile appears in Matches when:

1. It was liked.
2. Its profile ID is present in `seededLikes`.

## Reset the Demo

Stop the server and delete `.data/store.json`:

```bash
rm -rf .data
```

On Windows PowerShell:

```powershell
Remove-Item -Recurse -Force .data
```

Then restart:

```bash
npm run dev
```

Deleting the file resets swipes, feed progress, and derived matches. Static profile data remains unchanged.

## Troubleshooting

### Port 3000 is already in use

Stop the existing process:

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen |
  Select-Object -ExpandProperty OwningProcess -Unique |
  ForEach-Object { Stop-Process -Id $_ -Force }
```

Then run:

```bash
npm run dev
```

### The server reports another Next.js server is running

Stop the Next.js process or delete the `.next/dev/lock` lock file, then restart with `npm run dev`.

### Profiles do not load

Confirm:

1. The server is running.
2. `/api/feed` is reachable.
3. `.data/store.json` contains valid JSON.

A reset can also remove invalid swipe history:

```powershell
Remove-Item -Recurse -Force .data
```

### Images do not appear

The demo loads profile photos from Unsplash. Internet access and access to the Unsplash image URLs are required.

## Production Notes

The JSON file is intended only for local development and a single server. Before deploying publicly, replace it with:

- A managed database
- User authentication
- Per-user swipe records
- Per-user matches and crush lists
- Server-side authorization
- Persistent profile image storage
- Database migrations and backup procedures
