/**
 * LiveWaveform — Cross-platform animated audio waveform
 * Renders 20 bars that animate in a sine-wave pattern when active.
 * Uses react-native Animated API (compatible with react-native-web).
 */
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { palette } from './theme.js';

export interface LiveWaveformProps {
    active?: boolean;
    color?: string;
    barCount?: number;
    width?: number;
    height?: number;
}

const BAR_COUNT = 20;

export function LiveWaveform({
    active = false,
    color = palette.teal,
    barCount = BAR_COUNT,
    width = 120,
    height = 36,
}: LiveWaveformProps) {
    const anims = useRef(
        Array.from({ length: barCount }, () => new Animated.Value(0.15))
    ).current;

    useEffect(() => {
        if (!active) {
            anims.forEach((a) => Animated.timing(a, { toValue: 0.15, duration: 300, useNativeDriver: false }).start());
            return;
        }

        const loops = anims.map((anim, i) => {
            const delay = (i / barCount) * 600;
            return Animated.loop(
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.sequence([
                        Animated.timing(anim, { toValue: 0.9, duration: 300 + Math.random() * 200, useNativeDriver: false }),
                        Animated.timing(anim, { toValue: 0.15, duration: 300 + Math.random() * 200, useNativeDriver: false }),
                    ]),
                ])
            );
        });

        loops.forEach((l) => l.start());
        return () => loops.forEach((l) => l.stop());
    }, [active, anims, barCount]);

    const barWidth = (width / barCount) * 0.6;
    const gap = (width - barWidth * barCount) / (barCount - 1);

    return (
        <View style={[styles.container, { width, height }]}>
            {anims.map((anim, i) => (
                <Animated.View
                    key={i}
                    style={[
                        styles.bar,
                        {
                            width: barWidth,
                            height: anim.interpolate({ inputRange: [0, 1], outputRange: [2, height] }),
                            backgroundColor: color,
                            marginRight: i < barCount - 1 ? gap : 0,
                        },
                    ]}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flexDirection: 'row', alignItems: 'center' },
    bar: { borderRadius: 3 },
});
