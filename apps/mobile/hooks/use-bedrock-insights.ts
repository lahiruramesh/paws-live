/**
 * useBedrockInsights
 * Polls POST /api/bedrock/analyze every `intervalMs` ms when `active=true`.
 * Falls back gracefully if the AWS credentials are not configured.
 */
import { apiClient } from '@/services/api-client';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface BedrockInsight {
    label: string;
    confidence: number;
    updatedAt: number;
}

interface Options {
    cameraId: string;
    petName?: string;
    active?: boolean;
    intervalMs?: number;
}

export function useBedrockInsights({
    cameraId,
    petName,
    active = true,
    intervalMs = 5000,
}: Options) {
    const [insight, setInsight] = useState<BedrockInsight | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    const analyze = useCallback(async () => {
        if (!cameraId || !active) return;
        setLoading(true);
        setError(null);
        try {
            const result = await apiClient.analyzeFrame({ cameraId, petName });
            setInsight({
                label: result.label,
                confidence: result.confidence,
                updatedAt: Date.now(),
            });
        } catch (err: any) {
            setError(err?.message ?? 'Failed to analyze');
        } finally {
            setLoading(false);
        }
    }, [cameraId, petName, active]);

    useEffect(() => {
        if (!active) return;
        analyze(); // immediate first call
        const id = setInterval(analyze, intervalMs);
        return () => clearInterval(id);
    }, [active, analyze, intervalMs]);

    return { insight, loading, error, refetch: analyze };
}
