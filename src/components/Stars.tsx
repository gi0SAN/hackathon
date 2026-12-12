import { StyleSheet, Text, View } from 'react-native';

import { useThemedStyles, type ThemeColors } from '@/theme';

type StarsProps = {
  /** Average rating, 0-5. */
  rating: number;
  /** Optional rating count shown next to the stars. */
  count?: number;
  /** Star glyph font size. */
  size?: number;
};

/** Display-only star rating: five fixed star glyphs plus an optional count. */
export function Stars({ rating, count, size = 15 }: StarsProps) {
  const styles = useThemedStyles(createStyles);
  const rounded = rating > 0 ? Math.min(5, Math.round(rating)) : 0;
  const glyphs = '★'.repeat(rounded) + '☆'.repeat(5 - rounded);

  return (
    <View style={styles.row}>
      <Text
        style={[styles.stars, { fontSize: size }]}
        accessibilityLabel={`Rated ${rounded} out of 5 stars`}
      >
        {glyphs}
      </Text>
      {count !== undefined && (
        <Text style={[styles.count, { fontSize: Math.max(12, size - 3) }]}>
          {rating > 0
            ? `${rating.toFixed(1)} · ${count} rating${count === 1 ? '' : 's'}`
            : 'No ratings yet'}
        </Text>
      )}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexShrink: 1,
    },
    stars: {
      color: colors.star,
      letterSpacing: 1,
    },
    count: {
      color: colors.textMuted,
      flexShrink: 1,
    },
  });
