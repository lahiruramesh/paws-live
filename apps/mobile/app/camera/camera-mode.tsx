import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { webRTCService } from '@/services/webrtc';
import { useCameraStore } from '@/stores/use-camera-store';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CameraModeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const params = useLocalSearchParams();
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [isStreaming, setIsStreaming] = useState(false);
  const [connectionState, setConnectionState] = useState('new');

  const cameraId = params.cameraId as string;
  const { cameras, updateCamera } = useCameraStore();

  const camera = cameras.find(c => c._id === cameraId);

  const isConnected = connectionState === 'connected';

  useEffect(() => {
    webRTCService.onConnectionStateChange = (state) => {
      setConnectionState(state);
    };

    return () => {
      webRTCService.disconnect();
    };
  }, []);

  useEffect(() => {
    if (permission && !permission.granted) {
      Alert.alert(
        'Camera Permission Required',
        'Camera mode requires camera and microphone access to stream video and detect barks.',
        [
          { text: 'Cancel', onPress: () => router.back() },
          { text: 'Grant Permission', onPress: requestPermission }
        ]
      );
    }
  }, [permission, requestPermission, router]);

  const startStreaming = async () => {
    if (!camera) return;

    try {
      setIsStreaming(true);
      await webRTCService.startBroadcasting(cameraId);
      updateCamera(camera._id, { isOnline: true });
    } catch (error: any) {
      console.error('Failed to start streaming:', error);
      const isExpoGo = error?.message?.includes('Expo Go');
      Alert.alert(
        isExpoGo ? '📱 Dev Build Required' : 'Streaming Error',
        isExpoGo
          ? 'Live camera streaming requires a development build.\n\nRun: npx expo run:ios'
          : 'Failed to start camera streaming. Please try again.',
        [{ text: 'OK' }]
      );
      setIsStreaming(false);

    }
  };

  const stopStreaming = async () => {
    try {
      await webRTCService.disconnect();

      if (camera) {
        updateCamera(camera._id, { isOnline: false });
      }

      setConnectionState('new');
      setIsStreaming(false);
      router.back();
    } catch (error) {
      console.error('Failed to stop streaming:', error);
    }
  };

  if (!permission) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.text, { color: colors.text }]}>Requesting permissions...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          Camera Permission Required
        </Text>
        <Text style={[styles.text, { color: colors.textSecondary }]}>
          Grant camera and microphone access to use this device as a pet camera.
        </Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        mode="video"
        mute={false}
        videoQuality="1080p"
      >
        <View style={styles.overlay}>
          <View style={styles.statusBar}>
            <View style={[styles.statusIndicator, {
              backgroundColor: isConnected ? colors.success : isStreaming ? colors.accent : colors.error
            }]} />
            <Text style={[styles.statusText, { color: 'white' }]}>
              {isConnected ? 'Connected' : isStreaming ? 'Connecting...' : 'Ready'}
            </Text>
          </View>

          <View style={styles.cameraInfo}>
            <Text style={[styles.cameraName, { color: 'white' }]}>
              {camera?.name || 'Camera'}
            </Text>
          </View>

          <View style={styles.controls}>
            {!isStreaming ? (
              <TouchableOpacity
                style={[styles.controlButton, { backgroundColor: colors.primary }]}
                onPress={startStreaming}
              >
                <Text style={styles.controlButtonText}>Start Streaming</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.controlButton, { backgroundColor: colors.error }]}
                onPress={stopStreaming}
              >
                <Text style={styles.controlButtonText}>Stop Streaming</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.exitButton, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
              onPress={() => {
                if (isStreaming) {
                  Alert.alert(
                    'Exit Camera Mode',
                    'Stop streaming and exit camera mode?',
                    [
                      { text: 'Cancel' },
                      { text: 'Exit', onPress: stopStreaming }
                    ]
                  );
                } else {
                  router.back();
                }
              }}
            >
              <Text style={[styles.exitButtonText, { color: 'white' }]}>Exit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
  },
  cameraInfo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  controls: {
    padding: 24,
    paddingBottom: 50,
    gap: 16,
  },
  controlButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  controlButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  exitButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  exitButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  text: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignSelf: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
