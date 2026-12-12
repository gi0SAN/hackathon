import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { ReviewsSection } from '@/components/ReviewsSection';
import { Stars } from '@/components/Stars';
import { getSpace, rateSpace } from '@/lib/db';
import { useThemedStyles, type ThemeColors } from '@/theme';
import { averageRating, type StudySpace } from '@/types';

export default function SpaceDetailScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [space, setSpace] = useState<StudySpace | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [rated, setRated] = useState(false);
  const [myRating, setMyRating] = useState<number | null>(null);

  const load = useCallback(async () => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) {
      setNotFound(true);
      return;
    }
    const row = await getSpace(db, numericId);
    if (row) {
      setSpace(row);
      setNotFound(false);
    } else {
      setNotFound(true);
    }
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRate = async (stars: number) => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId) || !space) return;
    const clamped = Math.min(5, Math.max(1, Math.round(stars)));
    setMyRating(clamped);
    await rateSpace(db, numericId, clamped);
    setRated(true);
    await load();
  };

  if (notFound) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>This study space could not be found.</Text>
      </View>
    );
  }

  if (!space) {
    return (
      <View style={styles.center}>
        <Text style={styles.loading}>Loading...</Text>
      </View>
    );
  }

  const avg = averageRating(space);
  const fill = myRating ?? Math.round(avg);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{space.name}</Text>
      <Text style={styles.location}>{space.location}</Text>

      <View style={styles.ratingBox}>
        <Text style={styles.sectionLabel}>Student rating</Text>
        <Stars rating={avg} size={28} />
        <Text style={styles.ratingSummary}>
          {avg > 0
            ? `${avg.toFixed(1)} average from ${space.ratingCount} rating${space.ratingCount === 1 ? '' : 's'}`
            : 'No ratings yet — be the first!'}
        </Text>

        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((stars) => (
            <Pressable
              key={stars}
              style={({ pressed }) => [styles.starButton, pressed && styles.starPressed]}
              onPress={() => onRate(stars)}
              accessibilityRole="button"
              accessibilityLabel={`Rate ${stars} star${stars === 1 ? '' : 's'}`}
            >
              <Text
                style={[styles.starGlyph, fill >= stars && styles.starGlyphActive]}
                numberOfLines={1}
              >
                ★
              </Text>
            </Pressable>
          ))}
        </View>
        {rated ? <Text style={styles.thanks}>Thanks for rating!</Text> : null}

        <Pressable
          style={({ pressed }) => [
            styles.reviewButton,
            pressed && styles.reviewButtonPressed,
          ]}
          onPress={() =>
            router.push({
              pathname: '/review',
              params: { spaceId: String(space.id), spaceName: space.name },
            })
          }
          accessibilityLabel="Write a review for this study space"
        >
          <Text style={styles.reviewButtonText}>Write a Review</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionLabel}>About this space</Text>
      <Text style={styles.description}>{space.description}</Text>

      <ReviewsSection spaceId={space.id} onChanged={load} />

      <Text style={styles.addedLabel}>
        Added {new Date(space.createdAt).toLocaleDateString()}
      </Text>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      padding: 20,
      paddingBottom: 40,
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    loading: {
      color: colors.textMuted,
      fontSize: 15,
    },
    notFound: {
      color: colors.textMuted,
      fontSize: 15,
      textAlign: 'center',
    },
    title: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.primary,
    },
    location: {
      fontSize: 15,
      color: colors.textMuted,
      marginTop: 4,
    },
    ratingBox: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      marginTop: 20,
      alignItems: 'center',
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      alignSelf: 'flex-start',
      marginBottom: 8,
      marginTop: 4,
    },
    ratingSummary: {
      fontSize: 14,
      color: colors.textMuted,
      marginTop: 6,
      textAlign: 'center',
    },
    starRow: {
      flexDirection: 'row',
      marginTop: 14,
      gap: 6,
    },
    starButton: {
      width: 46,
      height: 46,
      borderRadius: 23,
      alignItems: 'center',
      justifyContent: 'center',
    },
    starPressed: {
      backgroundColor: colors.starPressed,
    },
    starGlyph: {
      fontSize: 32,
      color: colors.starEmpty,
    },
    starGlyphActive: {
      color: colors.star,
    },
    thanks: {
      marginTop: 10,
      fontSize: 14,
      color: colors.success,
      fontWeight: '600',
    },
    reviewButton: {
      marginTop: 16,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 11,
      paddingHorizontal: 20,
      backgroundColor: colors.surface,
    },
    reviewButtonPressed: {
      backgroundColor: colors.surfacePressed,
    },
    reviewButtonText: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: '700',
    },
    description: {
      fontSize: 16,
      color: colors.textSecondary,
      lineHeight: 24,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
    },
    addedLabel: {
      fontSize: 13,
      color: colors.textFaint,
      marginTop: 16,
      textAlign: 'center',
    },
  });
