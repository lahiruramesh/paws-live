/**
 * CameraFeed — wraps the WebRTC service to display a live video feed
 * for a connected camera. Replaces the previous LiveKit/Convex implementation.
 */
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { webRTCService } from '@/services/webrtc';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RTCView } from 'react-native-webrtc';

interface CameraFeedProps {
  cameraId: string;
  style?: any;
}

export function CameraFeed({ cameraId, style }: CameraFeedProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [isConnecting, setIsConnecting] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);

  const connect = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      webRTCService.onRemoteStream = (stream) => {
        setStreamUrl(stream.toURL());
        setIsConnecting(false);
      };
      webRTCService.onConnectionStateChange = (state) => {
        if (state === 'failed' || state === 'disconnected') {
          setError(`Connection ${state}`);
          setIsConnecting(false);
        }
      };
      await webRTCService.connectToCamera(cameraId);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to connect');
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    connect();
    return () => {
      webRTCService.disconnect();
    };
  }, [cameraId]);

  if (isConnecting) {
    return (
      <View style={[styles.container, style, { backgroundColor: colors.surface }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.statusText, { color: colors.textSecondary }]}>
          Connecting to camera...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, style, { backgroundColor: colors.surface }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>Connection failed</Text>
        <Text style={[styles.errorSubtext, { color: colors.textSecondary }]}>{error}</Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: colors.primary }]}
          onPress={connect}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!streamUrl) {
    return (
      <View style={[styles.container, style, { backgroundColor: colors.surface }]}>
        <Text style={[styles.statusText, { color: colors.textSecondary }]}>
          Waiting for camera feed…
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <RTCView streamURL={streamUrl} style={styles.videoView} objectFit="cover" />
      <View style={styles.statusIndicator}>
        <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
        <Text style={styles.statusTextSmall}>Live</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    overflow: 'hidden',
  },
  videoView: { width: '100%', height: '100%' },
  statusText: { fontSize: 16, marginTop: 12 },
  errorText: { fontSize: 18, fontWeight: '600' },
  errorSubtext: { fontSize: 14, marginTop: 8, textAlign: 'center', paddingHorizontal: 20 },
  retryButton: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  retryButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  statusIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statusTextSmall: { fontSize: 12, color: '#fff' },
});