import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Camera } from '@/types';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CameraCardProps {
  camera: Camera;
  onPress: () => void;
  style?: any;
}

export function CameraCard({ camera, onPress, style }: CameraCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();

  const handleUseThisDevice = () => {
    router.push(`/camera/camera-mode?cameraId=${camera._id}`);
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }, style]}
      onPress={onPress}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.name, { color: colors.text }]}>{camera.name}</Text>
          <View style={[styles.statusIndicator, {
            backgroundColor: camera.isOnline ? colors.success : colors.error
          }]}>
            <Text style={styles.statusText}>
              {camera.isOnline ? '●' : '●'}
            </Text>
          </View>
        </View>

        {camera.location && (
          <Text style={[styles.location, { color: colors.textSecondary }]}>
            📍 {camera.location}
          </Text>
        )}

        <View style={styles.footer}>
          <Text style={[styles.roomName, { color: colors.textSecondary }]}>
            Room: {camera.livekitRoomName}
          </Text>
          {camera.lastSeenAt && (
            <Text style={[styles.lastSeen, { color: colors.textSecondary }]}>
              {camera.isOnline ? 'Online now' : `Last seen ${formatTimeAgo(camera.lastSeenAt)}`}
            </Text>
          )}
        </View>

        {!camera.isOnline && (
          <TouchableOpacity
            style={[styles.useDeviceButton, { backgroundColor: colors.secondary }]}
            onPress={handleUseThisDevice}
          >
            <Text style={[styles.useDeviceButtonText, { color: 'white' }]}>
              📱 Use This Device as Camera
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 60) {
    return `${minutes}m ago`;
  } else if (hours < 24) {
    return `${hours}h ago`;
  } else {
    return `${days}d ago`;
  }
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginVertical: 4,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    color: 'white',
    fontSize: 8,
  },
  location: {
    fontSize: 14,
    marginBottom: 12,
  },
  footer: {
    gap: 4,
  },
  roomName: {
    fontSize: 12,
  },
  lastSeen: {
    fontSize: 12,
  },
  useDeviceButton: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  useDeviceButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});