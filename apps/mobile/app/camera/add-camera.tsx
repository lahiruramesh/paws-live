import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCameraStore } from '@/stores/use-camera-store';
import { Link, router } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function AddCameraScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { addCamera } = useCameraStore();

  const generateId = () => `cam-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

  const generateRoomName = () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `pawslive-${timestamp}-${random}`;
  };

  const handleAddCamera = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a camera name');
      return;
    }

    setIsLoading(true);
    try {
      const roomName = generateRoomName();
      const cameraId = generateId();

      addCamera({
        _id: cameraId,
        name: name.trim(),
        location: location.trim() || undefined,
        livekitRoomName: roomName,
        isOnline: false,
      });

      Alert.alert(
        'Camera Added',
        `Your camera "${name}" has been added.`,
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(tabs)/dashboard'),
          },
        ]
      );
    } catch (error) {
      console.error('Failed to add camera:', error);
      Alert.alert('Error', 'Failed to add camera. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseThisDevice = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a camera name');
      return;
    }

    setIsLoading(true);
    try {
      const roomName = generateRoomName();
      const cameraId = generateId();

      addCamera({
        _id: cameraId,
        name: name.trim(),
        location: location.trim() || undefined,
        livekitRoomName: roomName,
        isOnline: false,
      });

      router.replace(`/camera/camera-mode?cameraId=${cameraId}`);
    } catch (error) {
      console.error('Failed to add camera:', error);
      Alert.alert('Error', 'Failed to add camera. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Add Camera</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Set up a new camera to monitor your pets
          </Text>
        </View>

        <View style={styles.form}>
          <View style={[styles.inputGroup, { backgroundColor: colors.surface }]}>
            <Text style={[styles.label, { color: colors.text }]}>Camera Name *</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.text }]}
              placeholder="e.g., Living Room Camera"
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={setName}
              maxLength={50}
            />
          </View>

          <View style={[styles.inputGroup, { backgroundColor: colors.surface }]}>
            <Text style={[styles.label, { color: colors.text }]}>Location (Optional)</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.text }]}
              placeholder="e.g., Living Room"
              placeholderTextColor={colors.textSecondary}
              value={location}
              onChangeText={setLocation}
              maxLength={50}
            />
          </View>

          <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.infoTitle, { color: colors.text }]}>Camera Setup</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              Choose how to set up your camera:
            </Text>
            <View style={styles.setupOptions}>
              <TouchableOpacity
                style={[styles.setupOption, { borderColor: colors.primary }]}
                onPress={handleAddCamera}
                disabled={isLoading}
              >
                <Text style={[styles.setupOptionTitle, { color: colors.primary }]}>
                  Separate Device
                </Text>
                <Text style={[styles.setupOptionText, { color: colors.textSecondary }]}>
                  Use a spare phone/tablet as camera
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.setupOption, { borderColor: colors.secondary }]}
                onPress={handleUseThisDevice}
                disabled={isLoading}
              >
                <Text style={[styles.setupOptionTitle, { color: colors.secondary }]}>
                  This Device
                </Text>
                <Text style={[styles.setupOptionText, { color: colors.textSecondary }]}>
                  Use this phone as camera now
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.links}>
          <Link href="/(tabs)/dashboard" asChild>
            <TouchableOpacity>
              <Text style={[styles.link, { color: colors.primary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  form: {
    gap: 24,
  },
  inputGroup: {
    borderRadius: 12,
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  infoCard: {
    borderRadius: 12,
    padding: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  setupOptions: {
    gap: 12,
  },
  setupOption: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  setupOptionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  setupOptionText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 18,
  },
  links: {
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 24,
  },
  link: {
    fontSize: 16,
  },
});
