import { VideoThumbnail } from '@/components/video-thumbnail';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { apiClient } from '@/services/api-client';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface Clip {
    id: string;
    url: string;
    thumbnailUrl?: string;
    duration?: number;
    createdAt: number;
    cameraId: string;
}

export default function GalleryScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    const [clips, setClips] = useState<Clip[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchClips = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);
        try {
            const result = await apiClient.getClips({ limit: 40 });
            setClips(result.data ?? []);
        } catch (err: any) {
            setError(err?.message ?? 'Failed to load clips');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchClips(); }, [fetchClips]);

    const formatDate = (ts: number) => {
        const d = new Date(ts);
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) +
            ' · ' +
            d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const renderItem = ({ item, index }: { item: Clip; index: number }) => {
        const isLeft = index % 2 === 0;
        return (
            <View style={[styles.gridItem, isLeft ? styles.gridLeft : styles.gridRight]}>
                <VideoThumbnail
                    uri={item.url}
                    thumbnailUri={item.thumbnailUrl}
                    duration={item.duration}
                    width={ITEM_WIDTH}
                    height={ITEM_HEIGHT}
                />
                <Text style={[styles.clipDate, { color: colors.textSecondary }]} numberOfLines={1}>
                    {formatDate(item.createdAt)}
                </Text>
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={[styles.title, { color: colors.text }]}>🎬 Reel Gallery</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                        Nova-powered clips from your cameras
                    </Text>
                </View>
                <TouchableOpacity
                    style={[styles.refreshBtn, { backgroundColor: colors.surface }]}
                    onPress={() => fetchClips(true)}
                >
                    <Text style={{ color: colors.primary, fontSize: 16 }}>↻</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                        Loading clips…
                    </Text>
                </View>
            ) : error ? (
                <View style={styles.centered}>
                    <Text style={styles.errorEmoji}>⚠️</Text>
                    <Text style={[styles.errorText, { color: colors.text }]}>Could not load clips</Text>
                    <Text style={[styles.errorSub, { color: colors.textSecondary }]}>{error}</Text>
                    <TouchableOpacity
                        style={[styles.retryBtn, { backgroundColor: colors.primary }]}
                        onPress={() => fetchClips()}
                    >
                        <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : clips.length === 0 ? (
                <View style={styles.centered}>
                    <Text style={styles.emptyEmoji}>🎥</Text>
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>No clips yet</Text>
                    <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                        Bark or movement events will be saved here automatically.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={clips}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    contentContainerStyle={styles.grid}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => fetchClips(true)}
                            tintColor={colors.primary}
                        />
                    }
                />
            )}
        </View>
    );
}

const ITEM_WIDTH = 160;
const ITEM_HEIGHT = 110;
const GRID_GAP = 10;

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        padding: 24,
        paddingTop: 60,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
    subtitle: { fontSize: 14 },
    refreshBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    grid: {
        paddingHorizontal: 16,
        paddingBottom: 32,
        gap: GRID_GAP,
    },
    gridItem: {
        flex: 1,
        gap: 4,
    },
    gridLeft: { marginRight: GRID_GAP / 2 },
    gridRight: { marginLeft: GRID_GAP / 2 },
    clipDate: { fontSize: 11 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, gap: 12 },
    loadingText: { fontSize: 14, marginTop: 8 },
    errorEmoji: { fontSize: 40 },
    errorText: { fontSize: 18, fontWeight: '600' },
    errorSub: { fontSize: 14, textAlign: 'center' },
    retryBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, marginTop: 8 },
    retryBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
    emptyEmoji: { fontSize: 52, marginBottom: 4 },
    emptyTitle: { fontSize: 20, fontWeight: '600' },
    emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
