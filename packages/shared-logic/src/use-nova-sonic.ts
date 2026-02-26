/**
 * shared-logic — useNovaSonic (platform-agnostic)
 * ──────────────────────────────────────────────────
 * Shared hook for interacting with the Nova Sonic voice synthesis API.
 * Works in both:
 *  - React Native (expo-av Audio)  → detected by absence of window.AudioContext
 *  - Web (Web Audio API)           → detected by presence of window.AudioContext
 */

import { useCallback, useEffect, useRef, useState } from 'react';

// ── Config resolved at startup ─────────────────────────────────────────────────
const API_BASE =
    typeof window !== 'undefined'
        ? (window as any).__PAWSLIVE_API_BASE__ ?? 'http://localhost:3001'
        : process.env['EXPO_PUBLIC_API_BASE_URL'] ?? 'http://localhost:3001';

// ── Types ──────────────────────────────────────────────────────────────────────
export interface UseNovaSonicOptions {
    petName?: string;
    onError?: (err: string) => void;
}

export interface UseNovaSonicReturn {
    isRecording: boolean;
    isPlaying: boolean;
    error: string | null;
    startRecording: () => Promise<void>;
    stopRecording: () => Promise<void>;
    speakText: (text: string) => Promise<void>;
}

// ── Web helpers ────────────────────────────────────────────────────────────────
async function playMp3Web(mp3Base64: string): Promise<void> {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const bytes = Uint8Array.from(atob(mp3Base64), (c) => c.charCodeAt(0));
    const buffer = await audioContext.decodeAudioData(bytes.buffer);
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start(0);
    return new Promise((resolve) => { source.onended = () => resolve(); });
}

// ── Hook ───────────────────────────────────────────────────────────────────────
export function useNovaSonic(options: UseNovaSonicOptions = {}): UseNovaSonicReturn {
    const { petName = 'Pet', onError } = options;

    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Refs hold the native or web recorder instances
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    const reportError = useCallback((msg: string) => {
        setError(msg);
        onError?.(msg);
    }, [onError]);

    const startRecording = useCallback(async () => {
        setError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
            chunksRef.current = [];
            recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
            recorder.start(250);
            mediaRecorderRef.current = recorder;
            setIsRecording(true);
        } catch (err: any) {
            reportError(err?.message ?? 'Microphone access denied');
        }
    }, [reportError]);

    const stopRecording = useCallback(async () => {
        setIsRecording(false);
        const recorder = mediaRecorderRef.current;
        if (!recorder) return;
        recorder.stop();
        recorder.stream.getTracks().forEach((t) => t.stop());
        mediaRecorderRef.current = null;

        // Wait for final chunk
        await new Promise<void>((r) => setTimeout(r, 350));

        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const arrayBuffer = await blob.arrayBuffer();
        const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

        try {
            const res = await fetch(`${API_BASE}/api/nova-sonic/synthesize`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ audioBase64: base64, petName }),
            });
            const data = await res.json();
            if (!data.audioBase64) throw new Error(data.error ?? 'No audio returned');
            setIsPlaying(true);
            await playMp3Web(data.audioBase64);
        } catch (err: any) {
            reportError(err?.message ?? 'Nova Sonic request failed');
        } finally {
            setIsPlaying(false);
        }
    }, [petName, reportError]);

    /** Convenience: directly synthesise a text string without recording */
    const speakText = useCallback(async (text: string) => {
        setError(null);
        setIsPlaying(true);
        try {
            const res = await fetch(`${API_BASE}/api/nova-sonic/synthesize`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, petName }),
            });
            const data = await res.json();
            if (!data.audioBase64) throw new Error(data.error ?? 'No audio returned');
            await playMp3Web(data.audioBase64);
        } catch (err: any) {
            reportError(err?.message ?? 'speakText failed');
        } finally {
            setIsPlaying(false);
        }
    }, [petName, reportError]);

    // Cleanup on unmount
    useEffect(() => () => {
        mediaRecorderRef.current?.stop();
        mediaRecorderRef.current?.stream?.getTracks().forEach((t) => t.stop());
    }, []);

    return { isRecording, isPlaying, error, startRecording, stopRecording, speakText };
}
