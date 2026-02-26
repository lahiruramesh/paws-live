/**
 * StressGauge — circular arc gauge for pet stress level (0–100).
 * Uses React Native's Animated API + a manual SVG-math arc on View transforms.
 * No third-party chart library required.
 */
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

interface Props {
    score: number; // 0–100
    label?: string;
    size?: number;
}

function getZone(score: number): { color: string; label: string } {
    if (score <= 30) return { color: '#00b894', label: 'Calm' };
    if (score <= 60) return { color: '#fdcb6e', label: 'Alert' };
    if (score <= 80) return { color: '#e17055', label: 'Stressed' };
    return { color: '#d63031', label: 'Distressed' };
}

/**
 * Renders a simple arc as a series of small view-based tick marks rotated
 * around the center — no SVG dependency needed in RN bare workflow.
 */
export function StressGauge({ score, label, size = 160 }: Props) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const animScore = useRef(new Animated.Value(0)).current;
    const zone = getZone(score);

    useEffect(() => {
        Animated.timing(animScore, {
            toValue: score,
            duration: 800,
            useNativeDriver: false,
        }).start();
    }, [score, animScore]);

    const TOTAL_TICKS = 40;
    const RADIUS = size / 2 - 14;
    const START_ANGLE = -220; // degrees (starts bottom-left, sweeps right)
    const SWEEP = 260; // degrees total arc

    const ticks = Array.from({ length: TOTAL_TICKS }, (_, i) => {
        const fraction = i / (TOTAL_TICKS - 1);
        const angleDeg = START_ANGLE + fraction * SWEEP;
        const angleRad = (angleDeg * Math.PI) / 180;
        const x = RADIUS * Math.cos(angleRad);
        const y = RADIUS * Math.sin(angleRad);
        const tickScore = fraction * 100;
        const isActive = tickScore <= score;
        const tickColor = isActive ? getZone(tickScore).color : colors.border;
        return { x, y, color: tickColor, fraction };
    });

    return (
        <View style={[styles.wrapper, { width: size, height: size }]}>
            {/* Tick marks */}
            {ticks.map((tick, i) => (
                <View
                    key={i}
                    style={[
                        styles.tick,
                        {
                            backgroundColor: tick.color,
                            transform: [
                                { translateX: size / 2 + tick.x - 2 },
                                { translateY: size / 2 + tick.y - 2 },
                            ],
                        },
                    ]}
                />
            ))}

            {/* Center score */}
            <View style={[styles.center, { width: size * 0.5, height: size * 0.5 }]}>
                <Text style={[styles.scoreText, { color: zone.color, fontSize: size * 0.2 }]}>
                    {score}
                </Text>
                <Text style={[styles.zoneText, { color: colors.textSecondary, fontSize: size * 0.08 }]}>
                    {zone.label}
                </Text>
                {label && (
                    <Text style={[styles.labelText, { color: colors.textSecondary, fontSize: size * 0.07 }]}>
                        {label}
                    </Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    tick: {
        position: 'absolute',
        width: 4,
        height: 10,
        borderRadius: 2,
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
        gap: 2,
    },
    scoreText: {
        fontWeight: '700',
        lineHeight: undefined,
    },
    zoneText: {
        fontWeight: '600',
    },
    labelText: {
        textAlign: 'center',
    },
});
