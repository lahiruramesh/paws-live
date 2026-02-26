import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSettingsStore } from '@/stores/use-settings-store';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const {
    barkAlerts,
    movementAlerts,
    quietHoursEnabled,
    quietStart,
    quietEnd,
    setBarkAlerts,
    setMovementAlerts,
    setQuietHours,
    syncFromApi,
  } = useSettingsStore();

  useEffect(() => {
    syncFromApi();
  }, [syncFromApi]);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
      </View>

      <View style={styles.content}>
        {/* Notifications */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Notifications</Text>

          <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
            <View style={styles.settingLeft}>
              <Text style={[styles.settingText, { color: colors.text }]}>🔊 Bark Alerts</Text>
              <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
                Notify when barking is detected
              </Text>
            </View>
            <Switch
              value={barkAlerts}
              onValueChange={setBarkAlerts}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
            <View style={styles.settingLeft}>
              <Text style={[styles.settingText, { color: colors.text }]}>🏃 Movement Alerts</Text>
              <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
                Notify when movement is detected
              </Text>
            </View>
            <Switch
              value={movementAlerts}
              onValueChange={setMovementAlerts}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={[styles.settingText, { color: colors.text }]}>🌙 Quiet Hours</Text>
              <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
                {quietStart} – {quietEnd}
              </Text>
            </View>
            <Switch
              value={quietHoursEnabled}
              onValueChange={(v) => setQuietHours(quietStart, quietEnd, v)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* AI Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>AI Features</Text>

          <View style={[styles.infoItem, { borderBottomColor: colors.border }]}>
            <Text style={[styles.settingText, { color: colors.text }]}>🧠 Nova Pro Analysis</Text>
            <View style={[styles.badge, { backgroundColor: `${colors.success}20` }]}>
              <Text style={[styles.badgeText, { color: colors.success }]}>Active</Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <Text style={[styles.settingText, { color: colors.text }]}>🎙️ Nova Sonic Voice</Text>
            <View style={[styles.badge, { backgroundColor: `${colors.primary}20` }]}>
              <Text style={[styles.badgeText, { color: colors.primary }]}>Ready</Text>
            </View>
          </View>
        </View>

        {/* Account */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
          <View style={[styles.infoItem, { borderBottomColor: colors.border }]}>
            <Text style={[styles.settingText, { color: colors.text }]}>Change Password</Text>
            <Text style={[styles.arrow, { color: colors.textSecondary }]}>›</Text>
          </View>
        </View>

        {/* About */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
          <View style={styles.infoItem}>
            <Text style={[styles.settingText, { color: colors.text }]}>Version</Text>
            <Text style={[styles.settingValue, { color: colors.textSecondary }]}>1.0.0</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 24, paddingTop: 60 },
  title: { fontSize: 32, fontWeight: 'bold' },
  content: { paddingHorizontal: 24, gap: 20, paddingBottom: 40 },
  section: { borderRadius: 16, overflow: 'hidden' },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    padding: 16,
    paddingBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  settingLeft: { flex: 1, gap: 2 },
  settingText: { fontSize: 15 },
  settingDesc: { fontSize: 12 },
  settingValue: { fontSize: 15, fontWeight: '500' },
  arrow: { fontSize: 20 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  badgeText: { fontSize: 12, fontWeight: '600' },
});