import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemedStyles, type ThemeColors } from '@/theme';

type StarPickerProps = {
  /** Currently selected rating, 0-5 (0 means nothing selected yet). */
  value: number;
  onChange: (rating: number) => void;
  /** Star glyph font size. */
  size?: number;
};

/** Interactive 1-5 star picker used when writing a review. */
export function StarPicker({ value, onChange, size = 36 }: StarPickerProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {[1, 2, 3, 4, 5].map((stars) => (
        <Pressable
          key={stars}
          onPress={() => onChange(stars)}
          hitSlop={6}
          accessibilityRole="radio"
          accessibilityState={{ checked: value === stars }}
          accessibilityLabel={`Rate ${stars} star${stars === 1 ? '' : 's'}`}
          style={styles.button}
        >
          <Text
            style={[styles.star, { fontSize: size }, value >= stars && styles.starActive]}
            numberOfLines={1}
          >
            ★
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 4,
    },
    button: {
      paddingVertical: 2,
      paddingHorizontal: 2,
    },
    star: {
      color: colors.starEmpty,
    },
    starActive: {
      color: colors.star,
    },
  });
