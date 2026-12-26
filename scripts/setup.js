// StreamFlix MongoDB Setup & Verification Script (mongosh)
use("streamflix");

// --- 1. Seed realistic sample documents (idempotent replaceOne with upsert) ---
db.users.replaceOne(
  { _id: ObjectId("67b4a1001c2d3e4f5a6b7c01") },
  {
    _id: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
    email: "aruzhan.bekova@example.com",
    displayName: "Aruzhan Bekova",
    passwordHash: "$2b$12$KIX9vQm2u5T1pL8rW3zNeO8xF4jH6kM2nP9qR1sT7uV0wX2yZ4aB6",
    country: "KZ",
    preferredLanguage: "en",
    createdAt: ISODate("2025-01-12T09:15:00Z"),
    currentSubscription: {
      subscriptionId: ObjectId("67b4a5001c2d3e4f5a6b7c42"),
      planCode: "premium",
      status: "active",
      maxResolution: "4K",
      maxStreams: 4,
      priceMonthlyUsd: 15.99,
      startedAt: ISODate("2026-02-01T00:00:00Z"),
      renewsAt: ISODate("2026-03-01T00:00:00Z"),
      autoRenew: true
    },
    subscriptionHistory: [
      {
        subscriptionId: ObjectId("67b4a5001c2d3e4f5a6b7c41"),
        planCode: "standard",
        status: "expired",
        priceMonthlyUsd: 10.99,
        startedAt: ISODate("2025-01-12T09:20:00Z"),
        endedAt: ISODate("2026-02-01T00:00:00Z")
      }
    ],
    watchlist: [
      {
        titleId: ObjectId("67b4a2001c2d3e4f5a6b7c10"),
        title: "Dune: Part Two",
        posterUrl: "https://cdn.streamflix.example/posters/dune-part-two.jpg",
        addedAt: ISODate("2026-02-10T18:40:00Z")
      }
    ]
  },
  { upsert: true }
);

db.titles.replaceOne(
  { _id: ObjectId("67b4a2001c2d3e4f5a6b7c10") },
  {
    _id: ObjectId("67b4a2001c2d3e4f5a6b7c10"),
    title: "Dune: Part Two",
    type: "movie",
    releaseYear: 2024,
    durationSec: 9960,
    ageRating: "PG-13",
    genres: ["Sci-Fi", "Adventure", "Drama"],
    director: "Denis Villeneuve",
    cast: ["Timothee Chalamet", "Zendaya", "Rebecca Ferguson", "Javier Bardem"],
    synopsis: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
    posterUrl: "https://cdn.streamflix.example/posters/dune-part-two.jpg",
    videoManifestUrl: "https://cdn.streamflix.example/streams/dune-part-two/master.m3u8",
    availableResolutions: ["720p", "1080p", "4K"],
    requiredPlan: "standard",
    viewsCount: 428510,
    ratingStats: {
      average: 4.7,
      count: 18420,
      sum: 86574
    },
    recentReviews: [
      {
        ratingId: ObjectId("67b4a4001c2d3e4f5a6b7c30"),
        userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
        userDisplayName: "Aruzhan Bekova",
        score: 5,
        comment: "Stunning cinematography and sound design from start to finish.",
        createdAt: ISODate("2026-02-18T20:10:00Z")
      },
      {
        ratingId: ObjectId("67b4a4001c2d3e4f5a6b7c31"),
        userId: ObjectId("67b4a1001c2d3e4f5a6b7c02"),
        userDisplayName: "Daniyar Kassymov",
        score: 4,
        comment: "Great sequel with impressive world-building, slightly slow in the middle.",
        createdAt: ISODate("2026-02-17T16:45:00Z")
      }
    ],
    createdAt: ISODate("2024-05-21T00:00:00Z")
  },
  { upsert: true }
);

db.watch_history.replaceOne(
  { _id: ObjectId("67b4a3001c2d3e4f5a6b7c20") },
  {
    _id: ObjectId("67b4a3001c2d3e4f5a6b7c20"),
    userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
    titleId: ObjectId("67b4a2001c2d3e4f5a6b7c10"),
    titleSnapshot: {
      title: "Dune: Part Two",
      posterUrl: "https://cdn.streamflix.example/posters/dune-part-two.jpg",
      durationSec: 9960,
      type: "movie"
    },
    progressSec: 4320,
    completed: false,
    deviceType: "smart_tv",
    startedAt: ISODate("2026-02-18T18:30:00Z"),
    lastWatchedAt: ISODate("2026-02-18T19:42:00Z")
  },
  { upsert: true }
);

db.ratings.replaceOne(
  { _id: ObjectId("67b4a4001c2d3e4f5a6b7c30") },
  {
    _id: ObjectId("67b4a4001c2d3e4f5a6b7c30"),
    userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
    userDisplayName: "Aruzhan Bekova",
    titleId: ObjectId("67b4a2001c2d3e4f5a6b7c10"),
    score: 5,
    comment: "Stunning cinematography and sound design from start to finish.",
    createdAt: ISODate("2026-02-18T20:10:00Z"),
    updatedAt: ISODate("2026-02-18T20:10:00Z")
  },
  { upsert: true }
);

// --- 2. Create planned indexes (Step 3) ---
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ "currentSubscription.status": 1, "currentSubscription.renewsAt": 1 });

db.titles.createIndex({ genres: 1, "ratingStats.average": -1 });
db.titles.createIndex({ type: 1, viewsCount: -1 });

db.watch_history.createIndex({ userId: 1, titleId: 1 }, { unique: true });
db.watch_history.createIndex({ userId: 1, completed: 1, lastWatchedAt: -1 });
db.watch_history.createIndex({ lastWatchedAt: -1, titleId: 1 });

db.ratings.createIndex({ userId: 1, titleId: 1 }, { unique: true });
db.ratings.createIndex({ titleId: 1, createdAt: -1 });

// --- 3. Verify Top-3 workload queries (Step 5) ---
print("=== Operation 1: Title detail page ===");
printjson(
  db.titles.findOne(
    { _id: ObjectId("67b4a2001c2d3e4f5a6b7c10") },
    {
      title: 1,
      type: 1,
      releaseYear: 1,
      durationSec: 1,
      ageRating: 1,
      genres: 1,
      director: 1,
      cast: 1,
      synopsis: 1,
      posterUrl: 1,
      availableResolutions: 1,
      requiredPlan: 1,
      ratingStats: 1,
      recentReviews: 1
    }
  )
);

print("=== Operation 2: Update playback progress (heartbeat) ===");
printjson(
  db.watch_history.updateOne(
    {
      userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
      titleId: ObjectId("67b4a2001c2d3e4f5a6b7c10")
    },
    {
      $set: {
        progressSec: 4680,
        completed: false,
        deviceType: "smart_tv",
        lastWatchedAt: ISODate("2026-02-18T19:48:00Z")
      },
      $setOnInsert: {
        titleSnapshot: {
          title: "Dune: Part Two",
          posterUrl: "https://cdn.streamflix.example/posters/dune-part-two.jpg",
          durationSec: 9960,
          type: "movie"
        },
        startedAt: ISODate("2026-02-18T18:30:00Z")
      }
    },
    { upsert: true }
  )
);

print("=== Operation 3: Continue Watching row ===");
printjson(
  db.watch_history
    .find(
      { userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"), completed: false },
      { titleId: 1, titleSnapshot: 1, progressSec: 1, lastWatchedAt: 1 }
    )
    .sort({ lastWatchedAt: -1 })
    .limit(10)
    .toArray()
);
