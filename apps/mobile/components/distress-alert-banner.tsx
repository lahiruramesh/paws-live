import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Props {
    visible: boolean;
    cameraName?: string;
    eventType?: string;
    confidence?: number;
    onDismiss: () => void;
    onViewCamera?: () => void;
}

export function DistressAlertBanner({
    visible,
    cameraName,
    eventType = 'bark',
    confidence,
    onDismiss,
    onViewCamera,
}: Props) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const translateY = useRef(new Animated.Value(-120)).current;
    const shakeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => { });
            // Slide in
            Animated.spring(translateY, {
                toValue: 0,
                damping: 14,
                mass: 0.8,
                useNativeDriver: true,
            }).start();
            // Shake once for urgency
            Animated.sequence([
                Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
            ]).start();
        } else {
            Animated.timing(translateY, {
                toValue: -120,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }
    }, [visible, translateY, shakeAnim]);

    const icon = eventType === 'bark' ? '🔊' : eventType === 'movement' ? '🏃' : '⚠️';
    const title =
        eventType === 'bark' ? 'Bark Detected!'
            : eventType === 'movement' ? 'Movement Alert!'
                : 'Pet Alert!';

    return (
        <Animated.View
            style={[
                styles.banner,
                { transform: [{ translateY }, { translateX: shakeAnim }] },
            ]}
        >
            <View style={[styles.inner, { backgroundColor: colors.error }]}>
                <Text style={styles.icon}>{icon}</Text>
                <View style={styles.textBlock}>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.sub}>
                        {cameraName ?? 'Camera'}
                        {confidence ? ` · ${Math.round(confidence * 100)}% confidence` : ''}
                    </Text>
                </View>
                <View style={styles.actions}>
                    {onViewCamera && (
                        <TouchableOpacity style={styles.viewBtn} onPress={onViewCamera}>
                            <Text style={styles.viewBtnText}>View</Text>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity onPress={onDismiss} style={styles.dismissBtn}>
                        <Text style={styles.dismissText}>✕</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    banner: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        paddingHorizontal: 12,
        paddingTop: 52,
    },
    inner: {
        borderRadius: 14,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
    },
    icon: {
        fontSize: 26,
    },
    textBlock: {
        flex: 1,
        gap: 2,
    },
    title: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
    sub: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 12,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    viewBtn: {
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    viewBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },
    dismissBtn: {
        padding: 4,
    },
    dismissText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 16,
        fontWeight: '600',
    },
});
