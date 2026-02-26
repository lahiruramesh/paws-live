import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ResizeMode, Video } from 'expo-av';
import React, { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface Props {
    uri: string;
    thumbnailUri?: string;
    duration?: number;
    width?: number;
    height?: number;
}

export function VideoThumbnail({ uri, duration, width = 160, height = 110 }: Props) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const [fullscreen, setFullscreen] = useState(false);
    const [loading, setLoading] = useState(false);
    const videoRef = useRef<Video>(null);

    const formatDuration = (ms?: number) => {
        if (!ms) return '';
        const s = Math.floor(ms / 1000);
        const m = Math.floor(s / 60);
        const secs = s % 60;
        return `${m}:${String(secs).padStart(2, '0')}`;
    };

    return (
        <>
            <TouchableOpacity
                style={[styles.thumb, { width, height, backgroundColor: colors.surface }]}
                onPress={() => setFullscreen(true)}
                activeOpacity={0.85}
            >
                {/* We render the video directly as a paused thumbnail */}
                <Video
                    source={{ uri }}
                    style={styles.thumbVideo}
                    shouldPlay={false}
                    isMuted
                    resizeMode={ResizeMode.COVER}
                />

                {/* Play overlay */}
                <View style={styles.playOverlay}>
                    <View style={styles.playBtn}>
                        <Text style={styles.playIcon}>▶</Text>
                    </View>
                    {duration !== undefined && (
                        <Text style={styles.durationBadge}>{formatDuration(duration)}</Text>
                    )}
                </View>
            </TouchableOpacity>

            {/* Full-screen modal player */}
            <Modal
                visible={fullscreen}
                transparent={false}
                animationType="fade"
                onRequestClose={() => setFullscreen(false)}
            >
                <View style={styles.modalContainer}>
                    {loading && (
                        <ActivityIndicator
                            size="large"
                            color={colors.primary}
                            style={StyleSheet.absoluteFill}
                        />
                    )}
                    <Video
                        ref={videoRef}
                        source={{ uri }}
                        style={styles.fullVideo}
                        shouldPlay
                        useNativeControls
                        resizeMode={ResizeMode.CONTAIN}
                        onLoadStart={() => setLoading(true)}
                        onLoad={() => setLoading(false)}
                    />
                    <TouchableOpacity
                        style={styles.closeBtn}
                        onPress={() => {
                            videoRef.current?.pauseAsync();
                            setFullscreen(false);
                        }}
                    >
                        <Text style={styles.closeText}>✕ Close</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    thumb: {
        borderRadius: 10,
        overflow: 'hidden',
    },
    thumbVideo: {
        ...StyleSheet.absoluteFillObject,
    },
    playOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.25)',
    },
    playBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    playIcon: {
        fontSize: 14,
        color: '#2d3436',
        marginLeft: 2,
    },
    durationBadge: {
        position: 'absolute',
        bottom: 6,
        right: 8,
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 5,
        paddingVertical: 2,
        borderRadius: 4,
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
    },
    fullVideo: {
        width: '100%',
        height: '80%',
    },
    closeBtn: {
        position: 'absolute',
        top: 52,
        right: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
    },
    closeText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
});
