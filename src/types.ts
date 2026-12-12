export type StudySpace = {
  id: number;
  name: string;
  location: string;
  description: string;
  /** Sum of all star ratings submitted (1-5 each). */
  ratingSum: number;
  /** Number of ratings submitted. */
  ratingCount: number;
  createdAt: string;
};

export type NewStudySpace = {
  name: string;
  location: string;
  description: string;
};

export type Review = {
  id: number;
  spaceId: number;
  author: string;
  /** Star rating for this review, 1-5. */
  rating: number;
  comment: string;
  likes: number;
  dislikes: number;
  createdAt: string;
};

export type ReviewReply = {
  id: number;
  reviewId: number;
  author: string;
  comment: string;
  createdAt: string;
};

export type NewReviewReply = {
  /** Display name, or an empty string to post anonymously. */
  author: string;
  comment: string;
};

export type NewReview = {
  /** Display name, or an empty string to post anonymously. */
  author: string;
  /** Star rating for this review, 1-5. */
  rating: number;
  comment: string;
};

/** Maximum length of a written review. */
export const REVIEW_MAX_LENGTH = 600;

/** Average star rating (0-5), or 0 when no ratings exist yet. */
export function averageRating(space: Pick<StudySpace, 'ratingSum' | 'ratingCount'>): number {
  if (space.ratingCount === 0) return 0;
  return space.ratingSum / space.ratingCount;
}
