import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useActivityStore } from '@/stores/use-activity-store';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { events } = useActivityStore();

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    if (diffHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'bark': return '🐕';
      case 'movement': return '🏃';
      case 'offline': return '🔴';
      default: return '📹';
    }
  };

  const renderEvent = ({ item }: { item: any }) => (
    <TouchableOpacity style={[styles.eventItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.eventIcon}>
        <Text style={styles.iconText}>{getEventIcon(item.eventType)}</Text>
      </View>

      <View style={styles.eventContent}>
        <Text style={[styles.eventTitle, { color: colors.text }]}>
          {item.eventType === 'bark' ? 'Bark Detected' :
           item.eventType === 'movement' ? 'Movement Detected' :
           'Camera Offline'}
        </Text>
        <Text style={[styles.eventTime, { color: colors.textSecondary }]}>
          {formatTime(item._creationTime)}
        </Text>
      </View>

      {item.confidence && (
        <View style={styles.confidence}>
          <Text style={[styles.confidenceText, { color: colors.primary }]}>
            {Math.round(item.confidence * 100)}%
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Activity History</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Recent events from your cameras
        </Text>
      </View>

      <View style={styles.content}>
        {events.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
            <Text style={[styles.emptyIcon, { color: colors.textSecondary }]}>📹</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No activity yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Events from your cameras will appear here
            </Text>
          </View>
        ) : (
          <FlatList
            data={events}
            renderItem={renderEvent}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    padding: 32,
    marginVertical: 24,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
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
    lineHeight: 24,
  },
  list: {
    gap: 12,
    paddingVertical: 24,
  },
  eventItem: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  eventIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(95, 141, 136, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  eventContent: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  eventTime: {
    fontSize: 14,
  },
  confidence: {
    backgroundColor: 'rgba(95, 141, 136, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
