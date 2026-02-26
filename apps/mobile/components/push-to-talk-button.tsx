import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
    onRecordStart: () => void;
    onRecordEnd: () => void;
    isRecording?: boolean;
    disabled?: boolean;
}

export function PushToTalkButton({
    onRecordStart,
    onRecordEnd,
    isRecording = false,
    disabled = false,
}: Props) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    const scaleAnim = useRef(new Animated.Value(1)).current;
    const ring1Anim = useRef(new Animated.Value(1)).current;
    const ring2Anim = useRef(new Animated.Value(1)).current;
    const ring1Opacity = useRef(new Animated.Value(0)).current;
    const ring2Opacity = useRef(new Animated.Value(0)).current;

    const stopPulse = useRef<() => void>(() => { });

    const startPulse = useCallback(() => {
        ring1Anim.setValue(1);
        ring2Anim.setValue(1);
        ring1Opacity.setValue(0.6);
        ring2Opacity.setValue(0.4);

        const loop = Animated.loop(
            Animated.parallel([
                Animated.timing(ring1Anim, {
                    toValue: 2.2,
                    duration: 900,
                    easing: Easing.out(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(ring1Opacity, {
                    toValue: 0,
                    duration: 900,
                    useNativeDriver: true,
                }),
                Animated.sequence([
                    Animated.delay(300),
                    Animated.parallel([
                        Animated.timing(ring2Anim, {
                            toValue: 2.2,
                            duration: 900,
                            easing: Easing.out(Easing.ease),
                            useNativeDriver: true,
                        }),
                        Animated.timing(ring2Opacity, {
                            toValue: 0,
                            duration: 900,
                            useNativeDriver: true,
                        }),
                    ]),
                ]),
            ])
        );
        loop.start();
        stopPulse.current = () => {
            loop.stop();
            ring1Anim.setValue(1);
            ring2Anim.setValue(1);
            ring1Opacity.setValue(0);
            ring2Opacity.setValue(0);
        };
    }, [ring1Anim, ring2Anim, ring1Opacity, ring2Opacity]);

    useEffect(() => {
        if (isRecording) {
            Animated.spring(scaleAnim, { toValue: 0.9, useNativeDriver: true }).start();
            startPulse();
        } else {
            Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
            stopPulse.current();
        }
    }, [isRecording, scaleAnim, startPulse]);

    const handlePressIn = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => { });
        onRecordStart();
    }, [onRecordStart]);

    const handlePressOut = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
        onRecordEnd();
    }, [onRecordEnd]);

    const btnColor = disabled
        ? colors.border
        : isRecording
            ? colors.error
            : colors.primary;

    return (
        <View style={styles.container}>
            {/* Expanding rings */}
            <Animated.View
                style={[
                    styles.ring,
                    {
                        backgroundColor: btnColor,
                        opacity: ring1Opacity,
                        transform: [{ scale: ring1Anim }],
                    },
                ]}
            />
            <Animated.View
                style={[
                    styles.ring,
                    {
                        backgroundColor: btnColor,
                        opacity: ring2Opacity,
                        transform: [{ scale: ring2Anim }],
                    },
                ]}
            />

            <Pressable
                onLongPress={handlePressIn}
                onPressOut={handlePressOut}
                delayLongPress={100}
                disabled={disabled}
            >
                <Animated.View
                    style={[
                        styles.button,
                        {
                            backgroundColor: btnColor,
                            transform: [{ scale: scaleAnim }],
                        },
                    ]}
                >
                    <Text style={styles.micIcon}>{isRecording ? '🔴' : '🎙️'}</Text>
                    <Text style={styles.label}>
                        {disabled ? 'Unavailable' : isRecording ? 'Release' : 'Hold to Talk'}
                    </Text>
                </Animated.View>
            </Pressable>
        </View>
    );
}

const BTN_SIZE = 80;

const styles = StyleSheet.create({
    container: {
        width: BTN_SIZE,
        height: BTN_SIZE,
        justifyContent: 'center',
        alignItems: 'center',
    },
    ring: {
        position: 'absolute',
        width: BTN_SIZE,
        height: BTN_SIZE,
        borderRadius: BTN_SIZE / 2,
    },
    button: {
        width: BTN_SIZE,
        height: BTN_SIZE,
        borderRadius: BTN_SIZE / 2,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    micIcon: {
        fontSize: 22,
    },
    label: {
        color: '#fff',
        fontSize: 9,
        fontWeight: '600',
        marginTop: 2,
        textAlign: 'center',
    },
});
