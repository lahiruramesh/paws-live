import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { liveKitService } from '@/services/livekit';
import { BlurView } from 'expo-blur';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PushToTalkButtonProps {
  style?: any;
}

export function PushToTalkButton({ style }: PushToTalkButtonProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    // Check initial mic state
    const localParticipant = liveKitService.getLocalParticipant();
    if (localParticipant) {
      const micEnabled = localParticipant.isMicrophoneEnabled;
      setIsMicEnabled(micEnabled);
    }
  }, []);

  const handlePressIn = async () => {
    setIsPressed(true);
    try {
      await liveKitService.enableMicrophone();
      setIsMicEnabled(true);
    } catch (error) {
      console.error('Failed to enable microphone:', error);
    }
  };

  const handlePressOut = async () => {
    setIsPressed(false);
    try {
      await liveKitService.disableMicrophone();
      setIsMicEnabled(false);
    } catch (error) {
      console.error('Failed to disable microphone:', error);
    }
  };

  return (
    <View style={[styles.container, style]}>
      <BlurView intensity={80} tint={colorScheme === 'dark' ? 'dark' : 'light'} style={styles.blurContainer}>
        <TouchableOpacity
          style={[
            styles.button,
            {
              backgroundColor: isPressed ? colors.primary : 'rgba(255, 255, 255, 0.2)',
              borderColor: isPressed ? colors.primary : 'rgba(255, 255, 255, 0.3)',
            }
          ]}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.8}
        >
          <Text style={[styles.icon, { color: isPressed ? 'white' : colors.text }]}>
            🎤
          </Text>
          <Text style={[styles.label, {
            color: isPressed ? 'white' : colors.text,
            opacity: isPressed ? 1 : 0.8
          }]}>
            {isPressed ? 'Talking...' : 'Push to Talk'}
          </Text>
        </TouchableOpacity>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
  },
  blurContainer: {
    borderRadius: 50,
    overflow: 'hidden',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 50,
    borderWidth: 1,
    minHeight: 60,
  },
  icon: {
    fontSize: 20,
    marginRight: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
});