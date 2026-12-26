# StreamFlix — Movie Streaming Service (MongoDB Data Model)

Semester project repository for **NoSQL Databases / MongoDB** (Astana IT University).

## Domain
**Topic #6: Movie Streaming Service**  
Main conceptual entities: `Users`, `Subscriptions`, `Titles`, `WatchHistory`, `Ratings`.

## Repository Structure
```text
movie-streaming-mongodb/
├── README.md
├── docs/
│   └── a3/
│       ├── erd.png          # Conceptual Entity-Relationship Diagram
│       ├── erd.drawio       # Editable draw.io source for ERD
│       ├── crd.png          # MongoDB Collection Relationship Diagram
│       └── crd.drawio       # Editable draw.io source for CRD
├── data/
│   └── samples/
│       ├── users.json       # Sample user with embedded subscription & bounded watchlist
│       ├── titles.json      # Sample title with Computed ratingStats & Subset recentReviews
│       ├── watch_history.json # Sample watch progress with Extended Reference titleSnapshot
│       └── ratings.json     # Sample user rating & review document
└── scripts/
    └── setup.js             # mongosh script to seed sample docs, create indexes & run top-3 queries
```

## MongoDB Collections Overview
1. **`users`** — Profile details, embedded `currentSubscription`, bounded `subscriptionHistory` (max 24 entries), and bounded `watchlist` (max 200 items).
2. **`titles`** — Movie/series metadata, embedded `genres` & `cast`, **Computed** `ratingStats` & `viewsCount`, and **Subset** `recentReviews` (capped at 5 latest reviews).
3. **`watch_history`** — Unbounded viewing progress collection referencing `users` and `titles`, enriched with **Extended Reference** `titleSnapshot` for zero-`$lookup` "Continue Watching" queries.
4. **`ratings`** — Full collection of user ratings and reviews referencing `users` and `titles` (unique index on `{ userId: 1, titleId: 1 }`).

## Quick Start (MongoDB Compass / `mongosh`)
Open `>_MONGOSH` in MongoDB Compass or run:
```bash
mongosh scripts/setup.js
```
