import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { addSpace } from '@/lib/db';
import { useTheme, useThemedStyles, type ThemeColors } from '@/theme';

export default function AddScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { colors, mode } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (saving) return;
    if (!name.trim() || !location.trim() || !description.trim()) {
      setError('Please fill in the name, location, and description.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await addSpace(db, { name, location, description });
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
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Room / space name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="e.g. 3rd Floor Study Lounge"
          placeholderTextColor={colors.textFaint}
          keyboardAppearance={mode}
        />

        <Text style={styles.label}>Floor / location in Green Lane</Text>
        <TextInput
          style={styles.input}
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. 3rd Floor, Green Lane Academic Building"
          placeholderTextColor={colors.textFaint}
          keyboardAppearance={mode}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          value={description}
          onChangeText={setDescription}
          placeholder="What is this room like? Noise level, outlets, seating..."
          placeholderTextColor={colors.textFaint}
          keyboardAppearance={mode}
          multiline
          textAlignVertical="top"
        />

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
          <Text style={styles.submitText}>{saving ? 'Saving...' : 'Save Study Room'}</Text>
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
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 6,
      marginTop: 14,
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
      minHeight: 120,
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
