import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { StarPicker } from '@/components/StarPicker';
import { addReview } from '@/lib/db';
import { useTheme, useThemedStyles, type ThemeColors } from '@/theme';
import { REVIEW_MAX_LENGTH } from '@/types';

export default function AddReviewScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { colors, mode } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { spaceId, spaceName } = useLocalSearchParams<{
    spaceId: string;
    spaceName?: string;
  }>();
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (saving) return;

    const numericId = Number(spaceId);
    if (!Number.isFinite(numericId)) {
      setError('This study space could not be found.');
      return;
    }
    if (rating < 1) {
      setError('Choose a star rating from 1 to 5.');
      return;
    }
    if (!comment.trim()) {
      setError('Please write a short review before posting.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await addReview(db, numericId, { author, rating, comment });
      router.back();
    } catch {
      setError('Something went wrong while saving. Please try again.');
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ title: 'Write a Review' }} />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {spaceName ? (
          <View style={styles.subjectBox}>
            <Text style={styles.subjectLabel}>Reviewing</Text>
            <Text style={styles.subject}>{spaceName}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Your rating</Text>
        <View style={styles.ratingRow}>
          <StarPicker value={rating} onChange={setRating} />
          <Text style={styles.ratingHint}>
            {rating > 0 ? `${rating} of 5` : 'Tap to rate'}
          </Text>
        </View>

        <Text style={styles.label}>Your name (optional)</Text>
        <TextInput
          style={styles.input}
          value={author}
          onChangeText={setAuthor}
          placeholder="e.g. Kean student"
          placeholderTextColor={colors.textFaint}
          keyboardAppearance={mode}
          maxLength={60}
          autoCorrect={false}
        />

        <Text style={styles.label}>Your review</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          value={comment}
          onChangeText={setComment}
          placeholder="How is this space for studying? Noise level, outlets, seating, best times..."
          placeholderTextColor={colors.textFaint}
          keyboardAppearance={mode}
          multiline
          textAlignVertical="top"
          maxLength={REVIEW_MAX_LENGTH}
        />
        <Text style={styles.counter}>
          {comment.length}/{REVIEW_MAX_LENGTH}
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={({ pressed }) => [
            styles.submit,
            (pressed || saving) && styles.submitPressed,
            saving && styles.submitDisabled,
          ]}
          onPress={submit}
          disabled={saving}
        >
          <Text style={styles.submitText}>{saving ? 'Posting...' : 'Post Review'}</Text>
        </Pressable>

        <Pressable style={styles.cancel} onPress={() => router.back()} disabled={saving}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: {
      flex: 1,
    },
    container: {
      padding: 20,
      paddingBottom: 40,
    },
    subjectBox: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 12,
    },
    subjectLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    subject: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.primary,
      marginTop: 2,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 6,
      marginTop: 18,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    ratingHint: {
      fontSize: 14,
      color: colors.textMuted,
    },
    input: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.text,
    },
    textarea: {
      minHeight: 130,
    },
    counter: {
      fontSize: 12,
      color: colors.textFaint,
      marginTop: 6,
      textAlign: 'right',
    },
    error: {
      color: colors.danger,
      fontSize: 14,
      marginTop: 14,
    },
    submit: {
      backgroundColor: colors.button,
      borderRadius: 10,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: 24,
    },
    submitPressed: {
      opacity: 0.8,
    },
    submitDisabled: {
      opacity: 0.5,
    },
    submitText: {
      color: colors.buttonText,
      fontSize: 16,
      fontWeight: '700',
    },
    cancel: {
      alignItems: 'center',
      paddingVertical: 14,
    },
    cancelText: {
      color: colors.textMuted,
      fontSize: 15,
    },
  });
