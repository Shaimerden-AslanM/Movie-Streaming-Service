// StreamFlix Enhanced MongoDB Setup Script (mongosh / MongoDB Compass)
// Includes: $jsonSchema validators, 6 collections, sample docs (movie + series), indexes & top-3 queries
use("streamflix");

function ensureCollection(name, validator) {
  const exists = db.getCollectionNames().includes(name);
  if (!exists) {
    db.createCollection(name, { validator, validationLevel: "strict", validationAction: "error" });
  } else {
    db.runCommand({ collMod: name, validator, validationLevel: "strict", validationAction: "error" });
  }
}

// --- 1. Server-side $jsonSchema Validation Rules ---
ensureCollection("users", {
  $jsonSchema: {
    bsonType: "object",
    required: ["schemaVersion", "email", "displayName", "passwordHash", "country", "createdAt", "subscriptionHistory", "profiles"],
    properties: {
      schemaVersion: { bsonType: "int", minimum: 1 },
      email: { bsonType: "string", pattern: "^.+@.+\\..+$" },
      displayName: { bsonType: "string", minLength: 2, maxLength: 60 },
      country: { bsonType: "string", minLength: 2, maxLength: 2 },
      subscriptionHistory: { bsonType: "array", maxItems: 24 },
      profiles: {
        bsonType: "array",
        minItems: 1,
        maxItems: 5,
        items: {
          bsonType: "object",
          required: ["profileId", "name", "isKids", "maxAgeRating", "preferredLanguage", "watchlist"],
          properties: {
            maxAgeRating: { enum: ["G", "PG", "PG-13", "R", "TV-MA"] },
            watchlist: { bsonType: "array", maxItems: 200 }
          }
        }
      }
    }
  }
});

ensureCollection("titles", {
  $jsonSchema: {
    bsonType: "object",
    required: ["schemaVersion", "title", "type", "releaseYear", "ageRating", "genres", "requiredPlan", "viewsCount", "ratingStats", "recentReviews"],
    properties: {
      schemaVersion: { bsonType: "int", minimum: 1 },
      type: { enum: ["movie", "series"] },
      releaseYear: { bsonType: "int", minimum: 1900, maximum: 2030 },
      ageRating: { enum: ["G", "PG", "PG-13", "R", "TV-MA"] },
      requiredPlan: { enum: ["basic", "standard", "premium"] },
      genres: { bsonType: "array", minItems: 1, maxItems: 5 },
      cast: { bsonType: "array", maxItems: 15 },
      recentReviews: { bsonType: "array", maxItems: 5 }
    }
  }
});

ensureCollection("episodes", {
  $jsonSchema: {
    bsonType: "object",
    required: ["schemaVersion", "seriesId", "seriesTitle", "seasonNumber", "episodeNumber", "title", "durationSec", "videoManifestUrl"],
    properties: {
      schemaVersion: { bsonType: "int", minimum: 1 },
      seasonNumber: { bsonType: "int", minimum: 1 },
      episodeNumber: { bsonType: "int", minimum: 1 },
      durationSec: { bsonType: "int", minimum: 60 }
    }
  }
});

ensureCollection("watch_history", {
  $jsonSchema: {
    bsonType: "object",
    required: ["schemaVersion", "userId", "profileId", "titleId", "titleSnapshot", "progressSec", "completed", "deviceType", "startedAt", "lastWatchedAt"],
    properties: {
      schemaVersion: { bsonType: "int", minimum: 1 },
      progressSec: { bsonType: "int", minimum: 0 },
      completed: { bsonType: "bool" },
      deviceType: { enum: ["web", "ios", "android", "smart_tv"] }
    }
  }
});

ensureCollection("ratings", {
  $jsonSchema: {
    bsonType: "object",
    required: ["schemaVersion", "userId", "userDisplayName", "titleId", "score", "createdAt", "updatedAt"],
    properties: {
      schemaVersion: { bsonType: "int", minimum: 1 },
      score: { bsonType: "int", minimum: 1, maximum: 5 },
      comment: { bsonType: "string", maxLength: 1000 }
    }
  }
});

ensureCollection("title_daily_stats", {
  $jsonSchema: {
    bsonType: "object",
    required: ["schemaVersion", "titleId", "title", "date", "totalViews", "completedViews", "hourlyViews"],
    properties: {
      schemaVersion: { bsonType: "int", minimum: 1 },
      totalViews: { bsonType: "int", minimum: 0 },
      completedViews: { bsonType: "int", minimum: 0 }
    }
  }
});

// --- 2. Seed realistic sample documents ---
db.users.replaceOne(
  { _id: ObjectId("67b4a1001c2d3e4f5a6b7c01") },
  {
    _id: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
    schemaVersion: Int32(1),
    email: "aruzhan.bekova@example.com",
    displayName: "Aruzhan Bekova",
    passwordHash: "$2b$12$KIX9vQm2u5T1pL8rW3zNeO8xF4jH6kM2nP9qR1sT7uV0wX2yZ4aB6",
    country: "KZ",
    createdAt: ISODate("2025-01-12T09:15:00Z"),
    currentSubscription: {
      subscriptionId: ObjectId("67b4a5001c2d3e4f5a6b7c42"),
      planCode: "premium",
      status: "active",
      maxResolution: "4K",
      maxStreams: Int32(4),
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
    profiles: [
      {
        profileId: ObjectId("67b4a1101c2d3e4f5a6b7c01"),
        name: "Aruzhan",
        isKids: false,
        maxAgeRating: "TV-MA",
        preferredLanguage: "en",
        watchlist: [
          {
            titleId: ObjectId("67b4a2001c2d3e4f5a6b7c10"),
            title: "Dune: Part Two",
            posterUrl: "https://cdn.streamflix.example/posters/dune-part-two.jpg",
            addedAt: ISODate("2026-02-10T18:40:00Z")
          }
        ]
      },
      {
        profileId: ObjectId("67b4a1101c2d3e4f5a6b7c02"),
        name: "Arman (Kids)",
        isKids: true,
        maxAgeRating: "PG",
        preferredLanguage: "ru",
        watchlist: []
      }
    ]
  },
  { upsert: true }
);

// Polymorphic Title #1: Movie
db.titles.replaceOne(
  { _id: ObjectId("67b4a2001c2d3e4f5a6b7c10") },
  {
    _id: ObjectId("67b4a2001c2d3e4f5a6b7c10"),
    schemaVersion: Int32(1),
    title: "Dune: Part Two",
    type: "movie",
    releaseYear: Int32(2024),
    durationSec: Int32(9960),
    ageRating: "PG-13",
    genres: ["Sci-Fi", "Adventure", "Drama"],
    director: "Denis Villeneuve",
    cast: ["Timothee Chalamet", "Zendaya", "Rebecca Ferguson", "Javier Bardem"],
    synopsis: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
    posterUrl: "https://cdn.streamflix.example/posters/dune-part-two.jpg",
    videoManifestUrl: "https://cdn.streamflix.example/streams/dune-part-two/master.m3u8",
    availableResolutions: ["720p", "1080p", "4K"],
    requiredPlan: "standard",
    viewsCount: Long(428510),
    ratingStats: { average: 4.7, count: Int32(18420), sum: Int32(86574) },
    recentReviews: [
      {
        ratingId: ObjectId("67b4a4001c2d3e4f5a6b7c30"),
        userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
        userDisplayName: "Aruzhan Bekova",
        score: Int32(5),
        comment: "Stunning cinematography and sound design from start to finish.",
        createdAt: ISODate("2026-02-18T20:10:00Z")
      },
      {
        ratingId: ObjectId("67b4a4001c2d3e4f5a6b7c31"),
        userId: ObjectId("67b4a1001c2d3e4f5a6b7c02"),
        userDisplayName: "Daniyar Kassymov",
        score: Int32(4),
        comment: "Great sequel with impressive world-building, slightly slow in the middle.",
        createdAt: ISODate("2026-02-17T16:45:00Z")
      }
    ],
    createdAt: ISODate("2024-05-21T00:00:00Z")
  },
  { upsert: true }
);

// Polymorphic Title #2: Series
db.titles.replaceOne(
  { _id: ObjectId("67b4a2001c2d3e4f5a6b7c11") },
  {
    _id: ObjectId("67b4a2001c2d3e4f5a6b7c11"),
    schemaVersion: Int32(1),
    title: "Severance",
    type: "series",
    releaseYear: Int32(2022),
    seasonsCount: Int32(2),
    totalEpisodes: Int32(19),
    seriesStatus: "ongoing",
    creator: "Dan Erickson",
    ageRating: "TV-MA",
    genres: ["Sci-Fi", "Thriller", "Drama"],
    cast: ["Adam Scott", "Britt Lower", "Zach Cherry", "John Turturro"],
    synopsis: "Employees at Lumon Industries undergo a surgical procedure to separate their work and personal memories.",
    posterUrl: "https://cdn.streamflix.example/posters/severance.jpg",
    availableResolutions: ["720p", "1080p", "4K"],
    requiredPlan: "standard",
    viewsCount: Long(310400),
    ratingStats: { average: 4.8, count: Int32(12950), sum: Int32(62160) },
    recentReviews: [],
    createdAt: ISODate("2022-02-18T00:00:00Z")
  },
  { upsert: true }
);

db.episodes.replaceOne(
  { _id: ObjectId("67b4a2501c2d3e4f5a6b7c50") },
  {
    _id: ObjectId("67b4a2501c2d3e4f5a6b7c50"),
    schemaVersion: Int32(1),
    seriesId: ObjectId("67b4a2001c2d3e4f5a6b7c11"),
    seriesTitle: "Severance",
    seasonNumber: Int32(1),
    episodeNumber: Int32(1),
    title: "Good News About Hell",
    durationSec: Int32(3420),
    synopsis: "Mark is promoted to lead a team of employees who have surgically separated their work and personal memories.",
    videoManifestUrl: "https://cdn.streamflix.example/streams/severance/s01e01/master.m3u8",
    airDate: ISODate("2022-02-18T00:00:00Z"),
    viewsCount: Long(192340)
  },
  { upsert: true }
);

db.watch_history.replaceOne(
  { _id: ObjectId("67b4a3001c2d3e4f5a6b7c20") },
  {
    _id: ObjectId("67b4a3001c2d3e4f5a6b7c20"),
    schemaVersion: Int32(1),
    userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
    profileId: ObjectId("67b4a1101c2d3e4f5a6b7c01"),
    titleId: ObjectId("67b4a2001c2d3e4f5a6b7c10"),
    episodeId: null,
    titleSnapshot: {
      title: "Dune: Part Two",
      posterUrl: "https://cdn.streamflix.example/posters/dune-part-two.jpg",
      durationSec: Int32(9960),
      type: "movie"
    },
    progressSec: Int32(4320),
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
    schemaVersion: Int32(1),
    userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
    userDisplayName: "Aruzhan Bekova",
    titleId: ObjectId("67b4a2001c2d3e4f5a6b7c10"),
    score: Int32(5),
    comment: "Stunning cinematography and sound design from start to finish.",
    createdAt: ISODate("2026-02-18T20:10:00Z"),
    updatedAt: ISODate("2026-02-18T20:10:00Z")
  },
  { upsert: true }
);

db.title_daily_stats.replaceOne(
  { _id: ObjectId("67b4a6001c2d3e4f5a6b7c60") },
  {
    _id: ObjectId("67b4a6001c2d3e4f5a6b7c60"),
    schemaVersion: Int32(1),
    titleId: ObjectId("67b4a2001c2d3e4f5a6b7c10"),
    title: "Dune: Part Two",
    date: ISODate("2026-02-18T00:00:00Z"),
    totalViews: Int32(14820),
    completedViews: Int32(11340),
    avgWatchRatio: 0.86,
    hourlyViews: { "18": Int32(1420), "19": Int32(2310), "20": Int32(3180), "21": Int32(2890) }
  },
  { upsert: true }
);

// --- 3. Create Planned Indexes ---
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ "currentSubscription.status": 1, "currentSubscription.renewsAt": 1 });

db.titles.createIndex({ genres: 1, "ratingStats.average": -1 });
db.titles.createIndex({ type: 1, viewsCount: -1 });

db.episodes.createIndex({ seriesId: 1, seasonNumber: 1, episodeNumber: 1 }, { unique: true });

db.watch_history.createIndex({ userId: 1, profileId: 1, titleId: 1 }, { unique: true });
db.watch_history.createIndex({ userId: 1, profileId: 1, completed: 1, lastWatchedAt: -1 });

db.ratings.createIndex({ userId: 1, titleId: 1 }, { unique: true });
db.ratings.createIndex({ titleId: 1, createdAt: -1 });

db.title_daily_stats.createIndex({ titleId: 1, date: 1 }, { unique: true });
db.title_daily_stats.createIndex({ date: -1, totalViews: -1 });

// --- 4. Verify Top-3 Queries ---
print("=== Operation 1: Title detail page ===");
printjson(
  db.titles.findOne(
    { _id: ObjectId("67b4a2001c2d3e4f5a6b7c10") },
    { title: 1, type: 1, releaseYear: 1, durationSec: 1, genres: 1, ratingStats: 1, recentReviews: 1 }
  )
);

print("=== Operation 2: Per-profile playback progress heartbeat ===");
printjson(
  db.watch_history.updateOne(
    {
      userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"),
      profileId: ObjectId("67b4a1101c2d3e4f5a6b7c01"),
      titleId: ObjectId("67b4a2001c2d3e4f5a6b7c10")
    },
    {
      $set: { progressSec: Int32(4680), completed: false, deviceType: "smart_tv", lastWatchedAt: ISODate("2026-02-18T19:48:00Z") },
      $setOnInsert: {
        schemaVersion: Int32(1),
        episodeId: null,
        titleSnapshot: { title: "Dune: Part Two", posterUrl: "https://cdn.streamflix.example/posters/dune-part-two.jpg", durationSec: Int32(9960), type: "movie" },
        startedAt: ISODate("2026-02-18T18:30:00Z")
      }
    },
    { upsert: true }
  )
);

print("=== Operation 3: Per-profile Continue Watching row ===");
printjson(
  db.watch_history
    .find(
      { userId: ObjectId("67b4a1001c2d3e4f5a6b7c01"), profileId: ObjectId("67b4a1101c2d3e4f5a6b7c01"), completed: false },
      { titleId: 1, episodeId: 1, titleSnapshot: 1, progressSec: 1, lastWatchedAt: 1 }
    )
    .sort({ lastWatchedAt: -1 })
    .limit(10)
    .toArray()
);
