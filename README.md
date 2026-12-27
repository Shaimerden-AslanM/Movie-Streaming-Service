# StreamFlix — Movie Streaming Service (MongoDB Data Model)

Semester project repository for **NoSQL Databases / MongoDB** (Astana IT University, Group **BDA-2510**).  
**Team:** Aslan Shaimerden, Aisultan Tulbay, Sabyrzhan Altynbek.

## Domain
**Topic #6: Movie Streaming Service**  
Conceptual entities (7): `Users`, `Profiles`, `Subscriptions`, `Titles`, `Episodes`, `WatchHistory`, `Ratings` (+ daily view analytics).

## Repository Structure
```text
movie-streaming-mongodb/
├── README.md
├── docs/
│   └── a3/
│       ├── erd.png               # Conceptual Entity-Relationship Diagram (7 entities)
│       ├── erd.drawio            # Editable draw.io source for ERD
│       ├── crd.png               # MongoDB Collection Relationship Diagram (6 collections)
│       └── crd.drawio            # Editable draw.io source for CRD
├── data/
│   └── samples/
│       ├── users.json            # Embedded currentSubscription, capped history & up to 5 profiles
│       ├── titles.json           # Polymorphic movie/series, Computed ratingStats & Subset recentReviews
│       ├── episodes.json         # Referenced episodes for series with Extended Reference seriesTitle
│       ├── watch_history.json    # Per-profile playback progress with Extended Reference titleSnapshot
│       ├── ratings.json          # Full ratings/reviews archive referencing users & titles
│       └── title_daily_stats.json # Bucket pattern: 1 doc per title per day with hourly view counts
└── scripts/
    └── setup.js                  # mongosh script with $jsonSchema validators, indexes, samples & queries
```

## Design Patterns Applied
1. **Computed + Subset** (`titles.ratingStats`, `titles.viewsCount`, `titles.recentReviews` capped at 5)
2. **Extended Reference** (`watch_history.titleSnapshot`, `episodes.seriesTitle`, `ratings.userDisplayName`, `users.profiles[].watchlist`)
3. **Polymorphic** (`titles` stores both `movie` and `series` documents with type-specific fields)
4. **Bucket** (`title_daily_stats` aggregates hourly & daily views per title into one document/day)
5. **Schema Versioning** (`schemaVersion: 1` on every collection + MongoDB `$jsonSchema` validation)

## Quick Start (MongoDB Compass / `mongosh`)
Open `>_MONGOSH` in MongoDB Compass and paste `scripts/setup.js`, or run:
```bash
mongosh scripts/setup.js
```
