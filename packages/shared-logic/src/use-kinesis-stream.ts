/**
 * shared-logic — useKinesisStream
 * ──────────────────────────────────
 * Polls the Hono API for the latest Nova Pro vision analysis result
 * originating from the KVS PetCameraStream.  Works in both web and
 * React Native (uses standard fetch, no platform-specific APIs).
 */

import { useCallback, useEffect, useRef, useState } from 'react';

// ── Config ─────────────────────────────────────────────────────────────────────
const API_BASE =
    typeof window !== 'undefined'
        ? (window as any).__PAWSLIVE_API_BASE__ ?? 'http://localhost:3001'
        : process.env['EXPO_PUBLIC_API_BASE_URL'] ?? 'http://localhost:3001';

// ── Types ──────────────────────────────────────────────────────────────────────
export interface KinesisStreamStatus {
    /** Current activity classification from Nova Pro */
    status: string;
    /** 0–100 stress level */
    stress_level: number;
    /** 0–1 model confidence */
    confidence: number;
    /** Plain-English observation */
    notes: string;
    frameTimestamp: string;
    cameraId?: string;
}

export interface UseKinesisStreamOptions {
    cameraId?: string;
    /** Polling interval in ms. Defaults to 8 000 (8 s). */
    intervalMs?: number;
    /** Whether the stream is active. Defaults to true. */
    enabled?: boolean;
    onNewStatus?: (status: KinesisStreamStatus) => void;
    onError?: (err: string) => void;
}

export interface UseKinesisStreamReturn {
    status: KinesisStreamStatus | null;
    loading: boolean;
    error: string | null;
    refetch: () => void;
}

// ── Hook ───────────────────────────────────────────────────────────────────────
export function useKinesisStream(
    options: UseKinesisStreamOptions = {}
): UseKinesisStreamReturn {
    const {
        cameraId,
        intervalMs = 8_000,
        enabled = true,
        onNewStatus,
        onError,
    } = options;

    const [status, setStatus] = useState<KinesisStreamStatus | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const abortRef = useRef<AbortController | null>(null);
    const prevStatus = useRef<string | null>(null);

    const fetchStatus = useCallback(async () => {
        if (!enabled) return;
        abortRef.current?.abort();
        abortRef.current = new AbortController();
        setLoading(true);
        try {
            const url = cameraId
                ? `${API_BASE}/api/bedrock/analyze`
                : `${API_BASE}/api/bedrock/analyze`;

            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cameraId: cameraId ?? 'default' }),
                signal: abortRef.current.signal,
            });

            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            const data = await res.json();

            // Normalise: the /bedrock/analyze endpoint returns { label, confidence }
            // Map to the richer KinesisStreamStatus type expected by consumers
            const normalized: KinesisStreamStatus = {
                status: data.label ?? data.status ?? 'unknown',
                stress_level: data.stress_level ?? Math.round((1 - (data.confidence ?? 0.5)) * 60),
                confidence: data.confidence ?? 0.5,
                notes: data.notes ?? data.label ?? '',
                frameTimestamp: data.frameTimestamp ?? new Date().toISOString(),
                cameraId: cameraId,
            };

            setStatus(normalized);
            setError(null);

            // Notify only when status changes
            if (normalized.status !== prevStatus.current) {
                prevStatus.current = normalized.status;
                onNewStatus?.(normalized);
            }
        } catch (err: any) {
            if (err?.name === 'AbortError') return;
            const msg = err?.message ?? 'Stream status fetch failed';
            setError(msg);
            onError?.(msg);
        } finally {
            setLoading(false);
        }
    }, [cameraId, enabled, onNewStatus, onError]);

    useEffect(() => {
        if (!enabled) return;
        fetchStatus();
        const id = setInterval(fetchStatus, intervalMs);
        return () => {
            clearInterval(id);
            abortRef.current?.abort();
        };
    }, [enabled, intervalMs, fetchStatus]);

    return { status, loading, error, refetch: fetchStatus };
}
