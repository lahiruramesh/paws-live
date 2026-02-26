import { CameraCard } from '@/components/camera/camera-card';
import { DistressAlertBanner } from '@/components/distress-alert-banner';
import { PetInsightCard } from '@/components/pet-insight-card';
import { PushToTalkButton } from '@/components/push-to-talk-button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNovaSonic } from '@/hooks/use-nova-sonic';
import { useActivityStore } from '@/stores/use-activity-store';
import { useCameraStore } from '@/stores/use-camera-store';
import { Link } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

/**
 * Derive a mock insight from the most recent event for a camera.
 * Replace with useBedrockInsights once AWS keys are configured.
 */
function useMockInsight(cameraId: string) {
  const { events } = useActivityStore();
  return useMemo(() => {
    const latest = events.find((e) => e.cameraId === cameraId);
    if (!latest) return null;
    return {
      label:
        latest.eventType === 'bark'
          ? 'Barking — may need attention'
          : latest.eventType === 'movement'
            ? 'Moving around the room'
            : 'Camera went offline',
      confidence: latest.confidence ?? 0.75,
      petName: 'Pet',
      cameraId,
      updatedAt: latest._creationTime,
    };
  }, [events, cameraId]);
}

function CameraSection({ camera }: { camera: any }) {
  const insight = useMockInsight(camera._id);
  return (
    <View style={styles.cameraSection}>
      <CameraCard camera={camera} onPress={() => { }} />
      <PetInsightCard insight={insight} />
    </View>
  );
}

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { cameras } = useCameraStore();
  const { events } = useActivityStore();
  const { startRecording, stopRecording, isRecording } = useNovaSonic({ petName: 'Pet' });

  // Banner logic: show if there's a bark event in the last 30 seconds
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const latestAlert = useMemo(() => {
    const cutoff = Date.now() - 30_000;
    return events.find(
      (e) => e.eventType === 'bark' && e._creationTime > cutoff && (e.confidence ?? 0) > 0.75
    ) ?? null;
  }, [events]);

  const showBanner = !!latestAlert && !bannerDismissed;

  useEffect(() => {
    // Reset dismissed state when a new alert comes in
    if (latestAlert) setBannerDismissed(false);
  }, [latestAlert?._id]);

  const alertCamera = useMemo(
    () => cameras.find((c) => c._id === latestAlert?.cameraId),
    [cameras, latestAlert]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Distress alert banner — sits in the absolute top */}
      <DistressAlertBanner
        visible={showBanner}
        cameraName={alertCamera?.name}
        eventType={latestAlert?.eventType}
        confidence={latestAlert?.confidence}
        onDismiss={() => setBannerDismissed(true)}
      />

      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Dashboard</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Monitor your furry friends
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        {cameras.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No cameras set up yet
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Add your first camera to start monitoring your pets
              </Text>
              <Link href="/camera/add-camera" asChild>
                <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]}>
                  <Text style={styles.buttonText}>Add Camera</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        ) : (
          <View style={styles.cameraList}>
            <View style={styles.listHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Your Cameras ({cameras.length})
              </Text>
              <Link href="/camera/add-camera" asChild>
                <TouchableOpacity
                  style={[styles.addButton, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.addButtonText}>+ Add</Text>
                </TouchableOpacity>
              </Link>
            </View>

            <FlatList
              data={cameras}
              renderItem={({ item }) => <CameraSection camera={item} />}
              keyExtractor={(item) => item._id}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}
      </View>

      {/* Floating PTT button */}
      {cameras.length > 0 && (
        <View style={styles.pttContainer}>
          <PushToTalkButton
            onRecordStart={startRecording}
            onRecordEnd={stopRecording}
            isRecording={isRecording}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    padding: 24,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16 },
  content: { flex: 1, paddingHorizontal: 24 },
  emptyStateContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyState: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    padding: 32,
    width: '100%',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  button: {
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 12,
    minWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  cameraList: { flex: 1 },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 20, fontWeight: '600' },
  addButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  addButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
  list: { gap: 16, paddingBottom: 120 },
  cameraSection: { gap: 8 },
  pttContainer: {
    position: 'absolute',
    bottom: 32,
    right: 28,
  },
});
