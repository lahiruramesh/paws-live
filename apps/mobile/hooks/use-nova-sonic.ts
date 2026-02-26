/**
 * useNovaSonic
 * Records audio while the user holds the PTT button, encodes to base64, and
 * sends it to POST /api/nova-sonic/synthesize (which invokes the Lambda).
 * Plays back the returned synthesised audio.
 */
import { apiClient } from '@/services/api-client';
import { Audio } from 'expo-av';
import { useCallback, useRef, useState } from 'react';

interface Options {
    petName?: string;
}

export function useNovaSonic({ petName }: Options = {}) {
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const recordingRef = useRef<Audio.Recording | null>(null);
    const soundRef = useRef<Audio.Sound | null>(null);

    const startRecording = useCallback(async () => {
        setError(null);
        try {
            const { granted } = await Audio.requestPermissionsAsync();
            if (!granted) {
                setError('Microphone permission denied');
                return;
            }
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });
            const { recording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );
            recordingRef.current = recording;
            setIsRecording(true);
        } catch (err: any) {
            setError(err?.message ?? 'Failed to start recording');
        }
    }, []);

    const stopRecording = useCallback(async () => {
        setIsRecording(false);
        if (!recordingRef.current) return;
        try {
            await recordingRef.current.stopAndUnloadAsync();
            const uri = recordingRef.current.getURI();
            recordingRef.current = null;
            if (!uri) return;

            // Encode to base64 for API
            const base64 = await uriToBase64(uri);
            const result = await apiClient.synthesizeVoice({ audioBase64: base64, petName });

            // Play the response audio
            await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
            const { sound } = await Audio.Sound.createAsync({
                uri: `data:audio/wav;base64,${result.audioBase64}`,
            });
            soundRef.current = sound;
            setIsPlaying(true);
            await sound.playAsync();
            sound.setOnPlaybackStatusUpdate((status) => {
                if (!status.isLoaded || status.didJustFinish) {
                    setIsPlaying(false);
                }
            });
        } catch (err: any) {
            setError(err?.message ?? 'Nova Sonic request failed');
            setIsPlaying(false);
        }
    }, [petName]);

    return { startRecording, stopRecording, isRecording, isPlaying, error };
}

async function uriToBase64(uri: string): Promise<string> {
    const resp = await fetch(uri);
    const blob = await resp.blob();
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1] ?? '');
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}
