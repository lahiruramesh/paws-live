import { Colors } from '@/constants/theme';
import { api } from '@/convex/_generated/api';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { liveKitService } from '@/services/livekit';
import { VideoView } from '@livekit/react-native';
import { useMutation } from 'convex/react';
import React,{ useEffect,useState } from 'react';
import { ActivityIndicator,StyleSheet,Text,TouchableOpacity,View } from 'react-native';

interface CameraFeedProps {
  roomName: string;
  participantName: string;
  isPublisher?: boolean;
  style?: any;
}

export function CameraFeed({ roomName, participantName, isPublisher = false, style }: CameraFeedProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [isConnecting, setIsConnecting] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const generateToken = useMutation(api.livekit.generateToken);
  const room = liveKitService.getRoom();

  useEffect(() => {
    const connectToRoom = async () => {
      try {
        setIsConnecting(true);
        setError(null);
        
        const token = await generateToken({
          roomName,
          participantName,
          isPublisher,
        });
        
        await liveKitService.connectToRoom(roomName, token);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to connect');
      } finally {
        setIsConnecting(false);
      }
    };

    connectToRoom();

    return () => {
      // Cleanup will be handled by parent component
    };
  }, [roomName, participantName, isPublisher, generateToken]);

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
        <Text style={[styles.errorText, { color: colors.error }]}>
          Connection failed
        </Text>
        <Text style={[styles.errorSubtext, { color: colors.textSecondary }]}>
          {error}
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: colors.primary }]}
          onPress={async () => {
            setError(null);
            setIsConnecting(true);
            try {
              const token = await generateToken({
                roomName,
                participantName,
                isPublisher,
              });
              await liveKitService.connectToRoom(roomName, token);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Failed to connect');
              setIsConnecting(false);
            }
          }}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!room) {
    return (
      <View style={[styles.container, style, { backgroundColor: colors.surface }]}>
        <Text style={[styles.statusText, { color: colors.textSecondary }]}>
          No active connection
        </Text>
      </View>
    );
  }

  const participants = liveKitService.getParticipants();
  const filteredRemoteParticipants = participants.filter(p => !p.isLocal);

  if (filteredRemoteParticipants.length === 0) {
    return (
      <View style={[styles.container, style, { backgroundColor: colors.surface }]}>
        <Text style={[styles.statusText, { color: colors.textSecondary }]}>
          Waiting for camera feed...
        </Text>
      </View>
    );
  }

  // For simplicity, show the first remote participant's video
  const participant = filteredRemoteParticipants[0];
  const videoTrack = participant.getTrackPublications().find(
    (pub: any) => pub.kind === 'video' && pub.track
  );

  return (
    <View style={[styles.container, style]}>
      {videoTrack?.track ? (
        <VideoView
          style={styles.videoView}
          objectFit="cover"
        />
      ) : (
        <View style={[styles.noVideo, { backgroundColor: colors.surface }]}>
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>
            Video not available
          </Text>
        </View>
      )}

      {/* Connection status indicator */}
      <View style={styles.statusIndicator}>
        <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
        <Text style={[styles.statusTextSmall, { color: colors.textSecondary }]}>
          Live
        </Text>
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
  videoView: {
    width: '100%',
    height: '100%',
  },
  noVideo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  statusText: {
    fontSize: 16,
    marginTop: 12,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
  },
  errorSubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  statusIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusTextSmall: {
    fontSize: 12,
    color: 'white',
  },
});