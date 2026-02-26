import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { signOut, useSession } from '@/lib/auth-client';
import { useActivityStore } from '@/stores/use-activity-store';
import { useCameraStore } from '@/stores/use-camera-store';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { data: session } = useSession();
  const router = useRouter();
  const user = session?.user;

  const { cameras } = useCameraStore();
  const { events } = useActivityStore();

  const daysActive = useMemo(() => {
    if (events.length === 0) return 0;
    const oldest = Math.min(...events.map((e) => e._creationTime));
    return Math.max(1, Math.round((Date.now() - oldest) / 86_400_000));
  }, [events]);

  const handleSignOut = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => { await signOut(); },
      },
    ]);
  };

  const stats = [
    { label: 'Cameras', value: String(cameras.length), icon: '📹' },
    { label: 'Events', value: String(events.length), icon: '🔔' },
    { label: 'Days Active', value: String(daysActive), icon: '📅' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>
      </View>

      <View style={styles.content}>
        {/* Avatar card */}
        <View style={[styles.profileCard, { backgroundColor: colors.surface }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0)?.toUpperCase() ||
                user?.email?.charAt(0)?.toUpperCase() ||
                'U'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.name, { color: colors.text }]}>{user?.name || 'User'}</Text>
            <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
          </View>
        </View>

        {/* Live stats */}
        <View style={[styles.statsCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Stats</Text>
          <View style={styles.statsGrid}>
            {stats.map((s) => (
              <View key={s.label} style={styles.statItem}>
                <Text style={styles.statIcon}>{s.icon}</Text>
                <Text style={[styles.statNumber, { color: colors.primary }]}>{s.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* AI activity summary */}
        <View style={[styles.aiCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>AI Summary</Text>
          {events.length === 0 ? (
            <Text style={[styles.aiEmpty, { color: colors.textSecondary }]}>
              No events yet — start monitoring a camera to see AI-powered insights here.
            </Text>
          ) : (
            <>
              {(['bark', 'movement', 'offline'] as const).map((type) => {
                const count = events.filter((e) => e.eventType === type).length;
                const icon = type === 'bark' ? '🐕' : type === 'movement' ? '🏃' : '🔴';
                const label = type === 'bark' ? 'Barks' : type === 'movement' ? 'Movements' : 'Offline';
                if (count === 0) return null;
                return (
                  <View key={type} style={[styles.aiRow, { borderBottomColor: colors.border }]}>
                    <Text style={styles.aiIcon}>{icon}</Text>
                    <Text style={[styles.aiLabel, { color: colors.text }]}>{label}</Text>
                    <Text style={[styles.aiCount, { color: colors.primary }]}>{count}</Text>
                  </View>
                );
              })}
            </>
          )}
        </View>

        {/* Menu */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]}>
            <Text style={[styles.menuText, { color: colors.text }]}>Edit Profile</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]}>
            <Text style={[styles.menuText, { color: colors.text }]}>Notification Settings</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Text style={[styles.menuText, { color: colors.text }]}>Help & Support</Text>
            <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.signOutButton, { backgroundColor: colors.error }]}
          onPress={handleSignOut}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 24, paddingTop: 60 },
  title: { fontSize: 32, fontWeight: 'bold' },
  content: { paddingHorizontal: 24, gap: 20, paddingBottom: 40 },
  profileCard: {
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  profileInfo: { flex: 1, gap: 4 },
  name: { fontSize: 20, fontWeight: '600' },
  email: { fontSize: 14 },
  statsCard: { borderRadius: 16, padding: 20, gap: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center', gap: 4 },
  statIcon: { fontSize: 24 },
  statNumber: { fontSize: 28, fontWeight: 'bold' },
  statLabel: { fontSize: 12, textAlign: 'center' },
  aiCard: { borderRadius: 16, padding: 20, gap: 12 },
  aiEmpty: { fontSize: 14, lineHeight: 20 },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  aiIcon: { fontSize: 20 },
  aiLabel: { flex: 1, fontSize: 15 },
  aiCount: { fontSize: 16, fontWeight: '700' },
  section: { borderRadius: 16, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  menuText: { fontSize: 15 },
  menuArrow: { fontSize: 18 },
  signOutButton: { borderRadius: 16, padding: 16, alignItems: 'center' },
  signOutText: { color: 'white', fontSize: 16, fontWeight: '600' },
});