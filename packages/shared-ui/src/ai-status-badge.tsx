/**
 * AiStatusBadge — Cross-platform (Web + React Native via react-native-web)
 * Shows the current Nova Pro classification with animated pulse.
 */
import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { dashboardTheme, palette } from './theme.js';

export interface AiStatusBadgeProps {
    status: string;
    confidence?: number;
    stressLevel?: number;
    size?: 'sm' | 'md' | 'lg';
}

function resolveColor(status: string, stressLevel?: number): string {
    const s = status.toLowerCase();
    if (s === 'barking' || s === 'distressed') return palette.error;
    if (s === 'playing') return palette.info;
    if (s === 'eating') return palette.success;
    if (s === 'sleeping' || s === 'idle') return palette.teal;
    if (stressLevel !== undefined) {
        if (stressLevel >= 70) return palette.error;
        if (stressLevel >= 40) return palette.warning;
        return palette.success;
    }
    return palette.grey400;
}

export function AiStatusBadge({ status, confidence, stressLevel, size = 'md' }: AiStatusBadgeProps) {
    const pulseAnim = React.useRef(new Animated.Value(1)).current;
    const color = resolveColor(status, stressLevel);
    const isAlert = ['barking', 'distressed'].includes(status.toLowerCase());

    React.useEffect(() => {
        if (!isAlert) { pulseAnim.setValue(1); return; }
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 0.3, duration: 600, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [isAlert, pulseAnim]);

    const pad = size === 'sm' ? 4 : size === 'lg' ? 10 : 6;
    const fs = size === 'sm' ? 11 : size === 'lg' ? 15 : 13;
    const dot = size === 'sm' ? 6 : size === 'lg' ? 10 : 8;

    return (
        <View style={[
            styles.badge,
            { paddingHorizontal: pad + 4, paddingVertical: pad, backgroundColor: `${color}22`, borderColor: `${color}55` }
        ]}>
            <Animated.View style={[
                styles.dot, { width: dot, height: dot, borderRadius: dot / 2, backgroundColor: color, opacity: pulseAnim }
            ]} />
            <Text style={[styles.label, { color, fontSize: fs }]}>{status}</Text>
            {confidence !== undefined && (
                <Text style={[styles.conf, { fontSize: fs - 2 }]}>{Math.round(confidence * 100)}%</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderRadius: 20,
        borderWidth: 1,
        alignSelf: 'flex-start',
    },
    dot: {},
    label: { fontWeight: '600', textTransform: 'capitalize' },
    conf: { color: dashboardTheme.textSecondary, fontWeight: '500' },
});
