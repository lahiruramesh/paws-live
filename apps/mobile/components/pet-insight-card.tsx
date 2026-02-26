import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

export interface PetInsight {
    label: string;
    confidence: number; // 0–1
    petName?: string;
    cameraId: string;
    updatedAt?: number;
}

interface Props {
    insight: PetInsight | null;
    loading?: boolean;
}

export function PetInsightCard({ insight, loading = false }: Props) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const barAnim = useRef(new Animated.Value(0)).current;

    // Pulsing dot animation
    useEffect(() => {
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 0.4, duration: 900, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, [pulseAnim]);

    // Confidence bar animation
    useEffect(() => {
        if (insight) {
            Animated.timing(barAnim, {
                toValue: insight.confidence,
                duration: 600,
                useNativeDriver: false,
            }).start();
        } else {
            barAnim.setValue(0);
        }
    }, [insight, barAnim]);

    const barWidth = barAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    const confidenceColor =
        !insight ? colors.border
            : insight.confidence >= 0.8 ? colors.success
                : insight.confidence >= 0.5 ? colors.accent
                    : colors.error;

    if (loading) {
        return (
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
                <View style={styles.row}>
                    <View style={[styles.skeletonDot, { backgroundColor: colors.border }]} />
                    <View style={styles.skeletonLines}>
                        <View style={[styles.skeletonLine, { backgroundColor: colors.border, width: '60%' }]} />
                        <View style={[styles.skeletonLine, { backgroundColor: colors.border, width: '40%', marginTop: 6 }]} />
                    </View>
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.row}>
                {/* Live indicator dot */}
                <View style={styles.dotContainer}>
                    <Animated.View style={[styles.dotOuter, { backgroundColor: `${colors.primary}30`, opacity: pulseAnim }]} />
                    <View style={[styles.dotInner, { backgroundColor: colors.primary }]} />
                </View>

                <View style={styles.textBlock}>
                    <Text style={[styles.petName, { color: colors.textSecondary }]}>
                        {insight?.petName ? `🐾 ${insight.petName}` : '🐾 Pet'}
                    </Text>
                    <Text style={[styles.label, { color: colors.text }]} numberOfLines={2}>
                        {insight?.label ?? 'Analyzing…'}
                    </Text>
                </View>

                {insight && (
                    <View style={styles.confidenceBadge}>
                        <Text style={[styles.confidenceNumber, { color: confidenceColor }]}>
                            {Math.round(insight.confidence * 100)}%
                        </Text>
                        <Text style={[styles.confidenceSub, { color: colors.textSecondary }]}>sure</Text>
                    </View>
                )}
            </View>

            {/* Confidence bar */}
            <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
                <Animated.View style={[styles.barFill, { width: barWidth, backgroundColor: confidenceColor }]} />
            </View>

            {insight?.updatedAt && (
                <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
                    Updated {new Date(insight.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        gap: 10,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    dotContainer: {
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dotOuter: {
        position: 'absolute',
        width: 24,
        height: 24,
        borderRadius: 12,
    },
    dotInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    textBlock: {
        flex: 1,
        gap: 2,
    },
    petName: {
        fontSize: 11,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        lineHeight: 20,
    },
    confidenceBadge: {
        alignItems: 'center',
    },
    confidenceNumber: {
        fontSize: 18,
        fontWeight: '700',
    },
    confidenceSub: {
        fontSize: 10,
        marginTop: -2,
    },
    barTrack: {
        height: 4,
        borderRadius: 2,
        overflow: 'hidden',
    },
    barFill: {
        height: 4,
        borderRadius: 2,
    },
    timestamp: {
        fontSize: 11,
    },
    skeletonDot: {
        width: 28,
        height: 28,
        borderRadius: 14,
    },
    skeletonLines: {
        flex: 1,
        gap: 4,
    },
    skeletonLine: {
        height: 12,
        borderRadius: 6,
    },
});
