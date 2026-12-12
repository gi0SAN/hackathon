import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Stars } from '@/components/Stars';
import {
  MODE_OPTIONS,
  PALETTE_OPTIONS,
  useTheme,
  useThemedStyles,
  type ThemeColors,
} from '@/theme';

export default function SettingsScreen() {
  const { mode, palette, setMode, setPalette, reset } = useTheme();
  const styles = useThemedStyles(createStyles);
  const isDefault = mode === 'light' && palette === 'light';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.intro}>
        Make the app yours. Changes apply instantly and are saved on this device.
      </Text>

      <Text style={styles.sectionLabel}>Appearance</Text>
      <View style={styles.modeRow}>
        {MODE_OPTIONS.map((option) => {
          const selected = mode === option.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => setMode(option.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${option.label} appearance`}
              style={({ pressed }) => [
                styles.modeCard,
                selected && styles.selectedCard,
                pressed && styles.pressedCard,
              ]}
            >
              <Text style={[styles.modeGlyph, selected && styles.selectedAccent]}>
                {option.glyph}
              </Text>
              <Text style={[styles.modeLabel, selected && styles.selectedAccent]}>
                {option.label}
              </Text>
              <Text style={styles.modeDescription}>{option.description}</Text>
              {selected ? <Text style={styles.check}>✓</Text> : null}
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>Color scheme</Text>
      {PALETTE_OPTIONS.map((option) => {
        const selected = palette === option.id;
        return (
          <Pressable
            key={option.id}
            onPress={() => setPalette(option.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${option.label} color scheme`}
            style={({ pressed }) => [
              styles.paletteCard,
              selected && styles.selectedCard,
              pressed && styles.pressedCard,
            ]}
          >
            <View style={styles.swatchRow}>
              {option.swatches.map((swatch) => (
                <View key={swatch} style={[styles.swatch, { backgroundColor: swatch }]} />
              ))}
            </View>
            <View style={styles.paletteText}>
              <Text style={[styles.paletteLabel, selected && styles.selectedAccent]}>
                {option.label}
              </Text>
              <Text style={styles.paletteDescription}>{option.description}</Text>
            </View>
            {selected ? <Text style={styles.check}>✓</Text> : null}
          </Pressable>
        );
      })}

      <Text style={styles.sectionLabel}>Preview</Text>
      <View style={styles.preview}>
        <Text style={styles.previewTitle}>Rooftop Terrace</Text>
        <Text style={styles.previewLocation}>6th Floor, Green Lane Academic Building</Text>
        <View style={styles.previewStars}>
          <Stars rating={4} count={11} size={15} />
        </View>
        <Text style={styles.previewBody}>
          “Quiet in the mornings with a great view of the city.”
        </Text>
        <View style={styles.previewActions}>
          <View style={styles.previewButton}>
            <Text style={styles.previewButtonText}>Write a Review</Text>
          </View>
          <View style={styles.previewPill}>
            <Text style={styles.previewPillText}>2 reviews</Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={reset}
        disabled={isDefault}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDefault }}
        style={({ pressed }) => [
          styles.reset,
          pressed && styles.pressedCard,
          isDefault && styles.resetDisabled,
        ]}
      >
        <Text style={styles.resetText}>Reset to defaults</Text>
      </Pressable>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      padding: 20,
      paddingBottom: 40,
    },
    intro: {
      fontSize: 14,
      color: colors.textMuted,
      lineHeight: 21,
      backgroundColor: colors.surfaceSubtle,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginTop: 24,
      marginBottom: 10,
    },
    modeRow: {
      flexDirection: 'row',
      gap: 12,
    },
    modeCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.border,
      paddingVertical: 18,
      paddingHorizontal: 14,
      alignItems: 'flex-start',
    },
    selectedCard: {
      borderColor: colors.primary,
      backgroundColor: colors.surfaceSubtle,
    },
    pressedCard: {
      opacity: 0.75,
    },
    modeGlyph: {
      fontSize: 24,
      color: colors.textMuted,
    },
    modeLabel: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginTop: 8,
    },
    modeDescription: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },
    selectedAccent: {
      color: colors.primary,
    },
    check: {
      position: 'absolute',
      top: 12,
      right: 14,
      fontSize: 16,
      fontWeight: '800',
      color: colors.primary,
    },
    paletteCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.border,
      padding: 14,
      marginBottom: 10,
    },
    swatchRow: {
      flexDirection: 'row',
      gap: 4,
    },
    swatch: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: colors.border,
    },
    paletteText: {
      flex: 1,
    },
    paletteLabel: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    paletteDescription: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },
    preview: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
    },
    previewTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.primary,
    },
    previewLocation: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },
    previewStars: {
      marginTop: 10,
    },
    previewBody: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 21,
      marginTop: 10,
      fontStyle: 'italic',
    },
    previewActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 14,
    },
    previewButton: {
      backgroundColor: colors.button,
      borderRadius: 9,
      paddingVertical: 8,
      paddingHorizontal: 14,
    },
    previewButtonText: {
      color: colors.buttonText,
      fontSize: 13,
      fontWeight: '700',
    },
    previewPill: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: 9,
      paddingVertical: 8,
      paddingHorizontal: 12,
    },
    previewPillText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '600',
    },
    reset: {
      marginTop: 24,
      alignItems: 'center',
      paddingVertical: 13,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    resetDisabled: {
      opacity: 0.4,
    },
    resetText: {
      color: colors.textMuted,
      fontSize: 14,
      fontWeight: '600',
    },
  });
