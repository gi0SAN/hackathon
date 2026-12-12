import { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { getSpaces } from '@/lib/db';
import { Stars } from '@/components/Stars';
import { useTheme, useThemedStyles, type ThemeColors } from '@/theme';
import { averageRating, type StudySpace } from '@/types';

export default function ListScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { colors, mode } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [spaces, setSpaces] = useState<StudySpace[]>([]);
  const [search, setSearch] = useState('');

  // Re-runs when the screen gains focus and whenever the search query changes,
  // so newly added spaces appear as soon as the user navigates back.
  const refresh = useCallback(async () => {
    setSpaces(await getSpaces(db, search));
  }, [db, search]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.headerActions}>
              <Pressable
                onPress={() => router.push('/settings')}
                hitSlop={8}
                accessibilityLabel="Customize appearance"
                accessibilityRole="button"
              >
                <Text style={styles.headerGear}>⚙</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/add')}
                hitSlop={8}
                accessibilityLabel="Add a study space"
                accessibilityRole="button"
              >
                <Text style={styles.headerAdd}>+ Add</Text>
              </Pressable>
            </View>
          ),
        }}
      />

      <View style={styles.searchWrap}>
        <TextInput
          style={styles.search}
          value={search}
          onChangeText={setSearch}
          placeholder="Search rooms — try '6th floor' or 'café'"
          placeholderTextColor={colors.textFaint}
          keyboardAppearance={mode}
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Green Lane Academic Building</Text>
          <Text style={styles.bannerSubtitle}>
            1040 Morris Ave, Union NJ · Study rooms & spaces only
          </Text>
        </View>
      </View>

      <FlatList
        data={spaces}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {search
              ? `No Green Lane rooms match "${search}".`
              : 'No study rooms yet. Tap + Add to create one.'}
          </Text>
        }
        renderItem={({ item }) => {
          const avg = averageRating(item);
          return (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() =>
                router.push({ pathname: '/space/[id]', params: { id: item.id } })
              }
            >
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardLocation}>{item.location}</Text>
              <Text style={styles.cardDescription} numberOfLines={2}>
                {item.description}
              </Text>
              <View style={styles.cardFooter}>
                <Stars rating={avg} count={item.ratingCount} />
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 18,
    },
    headerGear: {
      color: colors.headerTint,
      fontSize: 19,
    },
    headerAdd: {
      color: colors.headerTint,
      fontSize: 16,
      fontWeight: '600',
    },
    searchWrap: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 4,
      backgroundColor: colors.background,
    },
    search: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
      fontSize: 15,
      color: colors.text,
      borderWidth: 1,
      borderColor: colors.border,
    },
    banner: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: 10,
      padding: 12,
      marginTop: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    bannerTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.primary,
    },
    bannerSubtitle: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },
    list: {
      padding: 16,
      paddingBottom: 32,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardPressed: {
      opacity: 0.7,
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.primary,
    },
    cardLocation: {
      fontSize: 13,
      color: colors.textMuted,
      marginTop: 2,
    },
    cardDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 8,
      lineHeight: 20,
    },
    cardFooter: {
      marginTop: 10,
    },
    empty: {
      textAlign: 'center',
      color: colors.textMuted,
      fontSize: 15,
      marginTop: 48,
      paddingHorizontal: 24,
      lineHeight: 22,
    },
  });
