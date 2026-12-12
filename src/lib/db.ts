import type { SQLiteDatabase } from 'expo-sqlite';

import type {
  NewReview,
  NewReviewReply,
  NewStudySpace,
  Review,
  ReviewReply,
  StudySpace,
} from '@/types';

/** This version of the app only covers the Green Lane Academic Building. */
const GREEN_LANE = 'Green Lane Academic Building';

// Study spaces in the Green Lane Academic Building (1040 Morris Ave, Union, NJ),
// based on the Kean University catalog and campus building information.
// New rooms start with no ratings; averages come only from written reviews.
const SEED_SPACES: NewStudySpace[] = [
  {
    name: 'Café Seating (Barnes & Noble)',
    location: `1st Floor, ${GREEN_LANE}`,
    description:
      'Café tables beside the Starbucks and bookstore. Outlets and snacks nearby — good for casual study, but expect some noise.',
  },
  {
    name: 'Bookstore Lounge',
    location: `1st Floor, ${GREEN_LANE}`,
    description:
      'Open lounge seats near the Barnes & Noble entrance. A convenient spot to get work done while waiting for class.',
  },
  {
    name: 'Classroom Study Space (Floors 2–5)',
    location: `Floors 2–5, ${GREEN_LANE}`,
    description:
      'Open student study spaces outside the classrooms and faculty offices on the academic floors. Usually quiet between classes.',
  },
  {
    name: 'E-Sports Arena',
    location: GREEN_LANE,
    description:
      'Gaming and tech space inside the building. Better for group sessions than silent studying.',
  },
  {
    name: 'William Loehning Conference Center',
    location: `6th Floor, ${GREEN_LANE}`,
    description:
      'Conference center and event spaces on the top floor — quiet when nothing is scheduled.',
  },
  {
    name: 'Rooftop Terrace',
    location: `6th Floor, ${GREEN_LANE}`,
    description:
      'Outdoor rooftop terrace with views toward New York City. Great for reading when the weather is nice.',
  },
  {
    name: 'Design Studio Workroom',
    location: GREEN_LANE,
    description:
      'Project workspace for the Robert Busch School of Design. Good for group work and studio sessions.',
  },
];

const DATABASE_VERSION = 6;

/**
 * Runs on app start via SQLiteProvider's onInit.
 * Version 2 scopes the app to the Green Lane Academic Building: any listings
 * from earlier versions (other buildings) are cleared and replaced with the
 * Green Lane study spaces above.
 * Version 3 adds written reviews, keyed to a study space.
 * Version 4 adds a key/value settings table for user preferences such as the
 * appearance mode and color palette.
 * Version 5 adds review likes/dislikes and threaded replies.
 * Version 6 rebuilds each space's rating from its written reviews, so rooms
 * without any reviews show 0 stars instead of invented seed ratings.
 */
export async function migrate(db: SQLiteDatabase): Promise<void> {
  try {
    await db.execAsync(`PRAGMA journal_mode = WAL;`);
  } catch {
    // WAL is not supported on every platform (e.g. some web setups); safe to skip.
  }

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS spaces (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      ratingSum INTEGER NOT NULL DEFAULT 0,
      ratingCount INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    );
  `);

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;
  if (currentVersion >= DATABASE_VERSION) return;

  if (currentVersion < 2) {
    await db.execAsync('DELETE FROM spaces;');

    const now = new Date().toISOString();
    for (const space of SEED_SPACES) {
      await db.runAsync(
        'INSERT INTO spaces (name, location, description, createdAt) VALUES (?, ?, ?, ?)',
        space.name,
        space.location,
        space.description,
        now
      );
    }
  }

  if (currentVersion < 3) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        spaceId INTEGER NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
        author TEXT NOT NULL,
        rating INTEGER NOT NULL,
        comment TEXT NOT NULL,
        likes INTEGER NOT NULL DEFAULT 0,
        dislikes INTEGER NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS reviews_spaceId_idx ON reviews (spaceId);
    `);
  } else {
    const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(reviews)');
    const names = new Set(columns.map((column) => column.name));
    if (!names.has('likes')) {
      await db.execAsync('ALTER TABLE reviews ADD COLUMN likes INTEGER NOT NULL DEFAULT 0;');
    }
    if (!names.has('dislikes')) {
      await db.execAsync('ALTER TABLE reviews ADD COLUMN dislikes INTEGER NOT NULL DEFAULT 0;');
    }
  }

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS review_replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      reviewId INTEGER NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
      author TEXT NOT NULL,
      comment TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS review_replies_reviewId_idx ON review_replies (reviewId);
  `);

  if (currentVersion < 4) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
    `);
  }

  if (currentVersion < 6) {
    // Ratings are derived from written reviews from now on. Rooms that have no
    // reviews (all seeded rooms on a fresh install) fall back to 0 stars.
    await db.execAsync(`
      UPDATE spaces
         SET ratingSum = COALESCE(
               (SELECT SUM(rating) FROM reviews WHERE reviews.spaceId = spaces.id), 0),
             ratingCount = COALESCE(
               (SELECT COUNT(*) FROM reviews WHERE reviews.spaceId = spaces.id), 0);
    `);
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

/** Returns all study spaces, optionally filtered by a search query. */
export async function getSpaces(db: SQLiteDatabase, search = ''): Promise<StudySpace[]> {
  const query = search.trim();
  if (!query) {
    return db.getAllAsync<StudySpace>(
      'SELECT * FROM spaces ORDER BY createdAt DESC, id DESC'
    );
  }
  const like = `%${query}%`;
  return db.getAllAsync<StudySpace>(
    'SELECT * FROM spaces WHERE name LIKE ? OR location LIKE ? OR description LIKE ? ORDER BY createdAt DESC, id DESC',
    like,
    like,
    like
  );
}

/** Returns a single study space by id, or null if not found. */
export async function getSpace(db: SQLiteDatabase, id: number): Promise<StudySpace | null> {
  const row = await db.getFirstAsync<StudySpace>('SELECT * FROM spaces WHERE id = ?', id);
  return row ?? null;
}

/** Inserts a new study space and returns its id. */
export async function addSpace(db: SQLiteDatabase, input: NewStudySpace): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO spaces (name, location, description, createdAt) VALUES (?, ?, ?, ?)',
    input.name.trim(),
    input.location.trim(),
    input.description.trim(),
    new Date().toISOString()
  );
  return result.lastInsertRowId;
}

/** Records a 1-5 star rating for a study space. */
export async function rateSpace(db: SQLiteDatabase, id: number, stars: number): Promise<void> {
  const clamped = Math.min(5, Math.max(1, Math.round(stars)));
  await db.runAsync(
    'UPDATE spaces SET ratingSum = ratingSum + ?, ratingCount = ratingCount + 1 WHERE id = ?',
    clamped,
    id
  );
}

/** Returns the written reviews for a study space, newest first. */
export async function getReviews(db: SQLiteDatabase, spaceId: number): Promise<Review[]> {
  return db.getAllAsync<Review>(
    `SELECT id, spaceId, author, rating, comment, likes, dislikes, createdAt
       FROM reviews
      WHERE spaceId = ?
      ORDER BY createdAt DESC, id DESC`,
    spaceId
  );
}

/**
 * Adds a written review and folds its star rating into the space's average.
 * Returns the new review id.
 */
export async function addReview(
  db: SQLiteDatabase,
  spaceId: number,
  input: NewReview
): Promise<number> {
  const rating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const author = input.author.trim() || 'Anonymous';
  const comment = input.comment.trim();

  let reviewId = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      'INSERT INTO reviews (spaceId, author, rating, comment, likes, dislikes, createdAt) VALUES (?, ?, ?, ?, 0, 0, ?)',
      spaceId,
      author,
      rating,
      comment,
      new Date().toISOString()
    );
    reviewId = result.lastInsertRowId;

    await db.runAsync(
      'UPDATE spaces SET ratingSum = ratingSum + ?, ratingCount = ratingCount + 1 WHERE id = ?',
      rating,
      spaceId
    );
  });

  return reviewId;
}

/** Removes a written review and takes its star rating back out of the average. */
export async function deleteReview(db: SQLiteDatabase, reviewId: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    const review = await db.getFirstAsync<{ spaceId: number; rating: number }>(
      'SELECT spaceId, rating FROM reviews WHERE id = ?',
      reviewId
    );
    if (!review) return;

    await db.runAsync('DELETE FROM reviews WHERE id = ?', reviewId);
    await db.runAsync(
      `UPDATE spaces
          SET ratingSum = MAX(0, ratingSum - ?),
              ratingCount = MAX(0, ratingCount - 1)
        WHERE id = ?`,
      review.rating,
      review.spaceId
    );
  });
}

/** Increments a review's like count. */
export async function likeReview(db: SQLiteDatabase, reviewId: number): Promise<void> {
  await db.runAsync('UPDATE reviews SET likes = likes + 1 WHERE id = ?', reviewId);
}

/** Increments a review's dislike count. */
export async function dislikeReview(db: SQLiteDatabase, reviewId: number): Promise<void> {
  await db.runAsync('UPDATE reviews SET dislikes = dislikes + 1 WHERE id = ?', reviewId);
}

/** Returns replies for a review, oldest first so conversation reads naturally. */
export async function getReviewReplies(
  db: SQLiteDatabase,
  reviewId: number
): Promise<ReviewReply[]> {
  return db.getAllAsync<ReviewReply>(
    `SELECT id, reviewId, author, comment, createdAt
       FROM review_replies
      WHERE reviewId = ?
      ORDER BY createdAt ASC, id ASC`,
    reviewId
  );
}

/** Adds a reply to a review and returns the new reply id. */
export async function addReviewReply(
  db: SQLiteDatabase,
  reviewId: number,
  input: NewReviewReply
): Promise<number> {
  const author = input.author.trim() || 'Anonymous';
  const comment = input.comment.trim();
  const result = await db.runAsync(
    'INSERT INTO review_replies (reviewId, author, comment, createdAt) VALUES (?, ?, ?, ?)',
    reviewId,
    author,
    comment,
    new Date().toISOString()
  );
  return result.lastInsertRowId;
}

/** Removes a single reply. */
export async function deleteReviewReply(db: SQLiteDatabase, replyId: number): Promise<void> {
  await db.runAsync('DELETE FROM review_replies WHERE id = ?', replyId);
}

/** Reads a saved user preference, or null when it has never been set. */
export async function getSetting(db: SQLiteDatabase, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    key
  );
  return row?.value ?? null;
}

/** Creates or updates a user preference. */
export async function setSetting(
  db: SQLiteDatabase,
  key: string,
  value: string
): Promise<void> {
  await db.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    key,
    value
  );
}
