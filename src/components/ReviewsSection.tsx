import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { Stars } from '@/components/Stars';
import {
  addReviewReply,
  deleteReview,
  deleteReviewReply,
  dislikeReview,
  getReviewReplies,
  getReviews,
  likeReview,
} from '@/lib/db';
import { useTheme, useThemedStyles, type ThemeColors } from '@/theme';
import type { Review, ReviewReply } from '@/types';

type ReviewsSectionProps = {
  spaceId: number;
  /** Called after a review is removed so the parent can refresh its rating summary. */
  onChanged?: () => void;
};

type ReplyDraft = { author: string; comment: string };

/** Lists written reviews with like/dislike reactions and threaded replies. */
export function ReviewsSection({ spaceId, onChanged }: ReviewsSectionProps) {
  const db = useSQLiteContext();
  const { colors, mode } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [repliesByReview, setRepliesByReview] = useState<Record<number, ReviewReply[]>>({});
  const [loaded, setLoaded] = useState(false);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<number, ReplyDraft>>({});
  const [postingReplyId, setPostingReplyId] = useState<number | null>(null);
  const [removingReplyId, setRemovingReplyId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const nextReviews = await getReviews(db, spaceId);
    const replyEntries = await Promise.all(
      nextReviews.map(async (review) => [review.id, await getReviewReplies(db, review.id)] as const)
    );
    setReviews(nextReviews);
    setRepliesByReview(Object.fromEntries(replyEntries));
    setLoaded(true);
  }, [db, spaceId]);

  // Re-runs when the screen regains focus, so a review just posted in the
  // modal shows up as soon as the user comes back.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const remove = async (review: Review) => {
    if (removingId !== null) return;
    setError('');
    setRemovingId(review.id);
    try {
      await deleteReview(db, review.id);
      setConfirmingId(null);
      await load();
      onChanged?.();
    } catch {
      setError('Could not remove that review. Please try again.');
    } finally {
      setRemovingId(null);
    }
  };

  const react = async (reviewId: number, kind: 'like' | 'dislike') => {
    setError('');
    try {
      if (kind === 'like') {
        await likeReview(db, reviewId);
      } else {
        await dislikeReview(db, reviewId);
      }
      await load();
    } catch {
      setError('Could not update that reaction. Please try again.');
    }
  };

  const updateDraft = (reviewId: number, patch: Partial<ReplyDraft>) => {
    setReplyDrafts((current) => {
      const existing = current[reviewId] ?? { author: '', comment: '' };
      return {
        ...current,
        [reviewId]: { ...existing, ...patch },
      };
    });
  };

  const submitReply = async (reviewId: number) => {
    const draft = replyDrafts[reviewId] ?? { author: '', comment: '' };
    const comment = draft.comment.trim();
    if (!comment || postingReplyId !== null) {
      if (!comment) setError('Write a reply before posting.');
      return;
    }
    setError('');
    setPostingReplyId(reviewId);
    try {
      await addReviewReply(db, reviewId, { author: draft.author, comment });
      setReplyDrafts((current) => ({ ...current, [reviewId]: { author: draft.author, comment: '' } }));
      setReplyingTo(null);
      await load();
    } catch {
      setError('Could not post that reply. Please try again.');
    } finally {
      setPostingReplyId(null);
    }
  };

  const removeReply = async (replyId: number) => {
    if (removingReplyId !== null) return;
    setError('');
    setRemovingReplyId(replyId);
    try {
      await deleteReviewReply(db, replyId);
      await load();
    } catch {
      setError('Could not remove that reply. Please try again.');
    } finally {
      setRemovingReplyId(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionLabel}>Reviews</Text>
        {loaded ? <Text style={styles.count}>{reviews.length}</Text> : null}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loaded && reviews.length === 0 ? (
        <Text style={styles.empty}>
          No written reviews yet. Be the first to share how this space is for studying.
        </Text>
      ) : null}

      {reviews.map((review) => {
        const removing = removingId === review.id;
        const replies = repliesByReview[review.id] ?? [];
        const draft = replyDrafts[review.id] ?? { author: '', comment: '' };
        const isReplying = replyingTo === review.id;
        const posting = postingReplyId === review.id;

        return (
          <View key={review.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.authorWrap}>
                <Text style={styles.author} numberOfLines={1}>
                  {review.author}
                </Text>
                <Text style={styles.date}>{new Date(review.createdAt).toLocaleDateString()}</Text>
              </View>
              <Stars rating={review.rating} size={14} />
            </View>

            <Text style={styles.comment}>{review.comment}</Text>

            <View style={styles.actionRow}>
              <Pressable
                onPress={() => react(review.id, 'like')}
                hitSlop={8}
                style={styles.actionPill}
                accessibilityLabel={`Like review by ${review.author}`}
              >
                <Text style={styles.actionPillText}>Helpful ({review.likes})</Text>
              </Pressable>
              <Pressable
                onPress={() => react(review.id, 'dislike')}
                hitSlop={8}
                style={styles.actionPill}
                accessibilityLabel={`Dislike review by ${review.author}`}
              >
                <Text style={styles.actionPillText}>Not helpful ({review.dislikes})</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setError('');
                  setReplyingTo((current) => (current === review.id ? null : review.id));
                }}
                hitSlop={8}
                style={styles.actionPill}
                accessibilityLabel={`Reply to review by ${review.author}`}
              >
                <Text style={styles.actionPillText}>{isReplying ? 'Cancel reply' : 'Reply'}</Text>
              </Pressable>
            </View>

            {replies.length > 0 ? (
              <View style={styles.repliesBlock}>
                <Text style={styles.repliesLabel}>
                  {replies.length} repl{replies.length === 1 ? 'y' : 'ies'}
                </Text>
                {replies.map((reply) => (
                  <View key={reply.id} style={styles.replyCard}>
                    <View style={styles.replyHeader}>
                      <View style={styles.authorWrap}>
                        <Text style={styles.replyAuthor} numberOfLines={1}>
                          {reply.author}
                        </Text>
                        <Text style={styles.replyDate}>
                          {new Date(reply.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => removeReply(reply.id)}
                        hitSlop={8}
                        disabled={removingReplyId === reply.id}
                        accessibilityLabel={`Remove reply by ${reply.author}`}
                      >
                        <Text style={styles.replyRemove}>
                          {removingReplyId === reply.id ? 'Removing...' : 'Remove'}
                        </Text>
                      </Pressable>
                    </View>
                    <Text style={styles.replyComment}>{reply.comment}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {isReplying ? (
              <View style={styles.replyForm}>
                <TextInput
                  style={styles.replyInput}
                  value={draft.author}
                  onChangeText={(value) => updateDraft(review.id, { author: value })}
                  placeholder="Your name (optional)"
                  placeholderTextColor={colors.textFaint}
                  keyboardAppearance={mode}
                  maxLength={60}
                  autoCorrect={false}
                />
                <TextInput
                  style={[styles.replyInput, styles.replyTextarea]}
                  value={draft.comment}
                  onChangeText={(value) => updateDraft(review.id, { comment: value })}
                  placeholder="Write a reply..."
                  placeholderTextColor={colors.textFaint}
                  keyboardAppearance={mode}
                  multiline
                  textAlignVertical="top"
                  maxLength={300}
                />
                <Pressable
                  style={({ pressed }) => [
                    styles.postReplyButton,
                    (pressed || posting) && styles.postReplyButtonPressed,
                  ]}
                  onPress={() => submitReply(review.id)}
                  disabled={posting}
                  accessibilityLabel="Post reply"
                >
                  <Text style={styles.postReplyText}>{posting ? 'Posting...' : 'Post reply'}</Text>
                </Pressable>
              </View>
            ) : null}

            {confirmingId === review.id ? (
              <View style={styles.confirmRow}>
                <Text style={styles.confirmText}>Remove this review?</Text>
                <Pressable onPress={() => setConfirmingId(null)} disabled={removing} hitSlop={8}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
                <Pressable onPress={() => remove(review)} disabled={removing} hitSlop={8}>
                  <Text style={styles.removeText}>{removing ? 'Removing...' : 'Remove'}</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => setConfirmingId(review.id)}
                hitSlop={8}
                style={styles.removeButton}
                accessibilityLabel={`Remove review by ${review.author}`}
              >
                <Text style={styles.removeLink}>Remove review</Text>
              </Pressable>
            )}
          </View>
        );
      })}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      marginTop: 24,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    count: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
      backgroundColor: colors.surfaceSubtle,
      borderRadius: 10,
      paddingHorizontal: 8,
      paddingVertical: 2,
      overflow: 'hidden',
    },
    empty: {
      fontSize: 14,
      color: colors.textMuted,
      lineHeight: 21,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
    },
    error: {
      color: colors.danger,
      fontSize: 14,
      marginBottom: 10,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      marginBottom: 12,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 12,
    },
    authorWrap: {
      flexShrink: 1,
    },
    author: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    date: {
      fontSize: 12,
      color: colors.textFaint,
      marginTop: 2,
    },
    comment: {
      fontSize: 15,
      color: colors.textSecondary,
      lineHeight: 22,
      marginTop: 10,
    },
    actionRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 12,
    },
    actionPill: {
      backgroundColor: colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 7,
    },
    actionPillText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    repliesBlock: {
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 10,
    },
    repliesLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    replyCard: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: 10,
      padding: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    replyHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 10,
    },
    replyAuthor: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.text,
    },
    replyDate: {
      fontSize: 11,
      color: colors.textFaint,
      marginTop: 2,
    },
    replyComment: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginTop: 6,
    },
    replyRemove: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.danger,
    },
    replyForm: {
      marginTop: 12,
      gap: 10,
    },
    replyInput: {
      backgroundColor: colors.background,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
      color: colors.text,
    },
    replyTextarea: {
      minHeight: 72,
    },
    postReplyButton: {
      alignSelf: 'flex-start',
      backgroundColor: colors.button,
      borderRadius: 8,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    postReplyButtonPressed: {
      opacity: 0.8,
    },
    postReplyText: {
      color: colors.buttonText,
      fontSize: 13,
      fontWeight: '700',
    },
    removeButton: {
      alignSelf: 'flex-start',
      marginTop: 12,
    },
    removeLink: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.danger,
    },
    confirmRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 14,
      marginTop: 12,
    },
    confirmText: {
      flexGrow: 1,
      fontSize: 13,
      color: colors.textMuted,
    },
    cancelText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textMuted,
    },
    removeText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.danger,
    },
  });
