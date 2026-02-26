import { StressGauge } from '@/components/stress-gauge';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useActivityStore } from '@/stores/use-activity-store';
import React, { useMemo } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';

interface StressDataPoint {
    time: string;
    score: number;
    label: string;
}

/** Derive a simplistic stress score from event confidence */
function eventToStressScore(event: { eventType: string; confidence?: number }): number {
    const base = event.eventType === 'bark' ? 70 : event.eventType === 'movement' ? 40 : 90;
    const conf = event.confidence ?? 0.5;
    return Math.min(100, Math.round(base * conf));
}

export default function StressScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const { events } = useActivityStore();

    const recentEvents = events.slice(0, 20);

    const currentScore = useMemo(() => {
        if (recentEvents.length === 0) return 0;
        const avg =
            recentEvents.reduce((sum, e) => sum + eventToStressScore(e), 0) /
            recentEvents.length;
        return Math.round(avg);
    }, [recentEvents]);

    const timeline: StressDataPoint[] = useMemo(() => {
        return recentEvents.slice(0, 10).map((e) => ({
            time: new Date(e._creationTime).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
            }),
            score: eventToStressScore(e),
            label:
                e.eventType === 'bark'
                    ? 'Barking'
                    : e.eventType === 'movement'
                        ? 'Movement'
                        : 'Offline',
        }));
    }, [recentEvents]);

    const renderTimelineItem = ({ item }: { item: StressDataPoint }) => {
        const barColor =
            item.score <= 30 ? colors.success
                : item.score <= 60 ? '#fdcb6e'
                    : item.score <= 80 ? '#e17055'
                        : colors.error;

        return (
            <View style={[styles.timelineItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.timelineLeft}>
                    <Text style={[styles.timelineTime, { color: colors.textSecondary }]}>{item.time}</Text>
                    <Text style={[styles.timelineLabel, { color: colors.text }]}>{item.label}</Text>
                </View>
                {/* Bar */}
                <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
                    <View
                        style={[
                            styles.barFill,
                            { width: `${item.score}%` as any, backgroundColor: barColor },
                        ]}
                    />
                </View>
                <Text style={[styles.barScore, { color: barColor }]}>{item.score}</Text>
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>🧠 Stress Dashboard</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Pet emotional trend analysis
                </Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                {/* Current gauge */}
                <View style={[styles.gaugeCard, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Current Level</Text>
                    <View style={styles.gaugeRow}>
                        <StressGauge score={currentScore} label="avg last 20 events" size={180} />
                        <View style={styles.legendBlock}>
                            {[
                                { range: '0–30', label: 'Calm', color: colors.success },
                                { range: '31–60', label: 'Alert', color: '#fdcb6e' },
                                { range: '61–80', label: 'Stressed', color: '#e17055' },
                                { range: '81+', label: 'Distressed', color: colors.error },
                            ].map((z) => (
                                <View key={z.label} style={styles.legendRow}>
                                    <View style={[styles.legendDot, { backgroundColor: z.color }]} />
                                    <Text style={[styles.legendRange, { color: colors.textSecondary }]}>{z.range}</Text>
                                    <Text style={[styles.legendLabel, { color: colors.text }]}>{z.label}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>

                {/* Timeline */}
                <View style={styles.timelineHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Events</Text>
                </View>

                {timeline.length === 0 ? (
                    <View style={[styles.emptyBox, { backgroundColor: colors.surface }]}>
                        <Text style={styles.emptyEmoji}>📊</Text>
                        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                            No events recorded yet. Start monitoring a camera to see stress trends.
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={timeline}
                        renderItem={renderTimelineItem}
                        keyExtractor={(_, i) => String(i)}
                        scrollEnabled={false}
                        contentContainerStyle={styles.timelineList}
                    />
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { padding: 24, paddingTop: 60 },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
    subtitle: { fontSize: 14 },
    scroll: { paddingHorizontal: 20, paddingBottom: 40, gap: 20 },
    gaugeCard: {
        borderRadius: 18,
        padding: 20,
        gap: 16,
    },
    sectionTitle: { fontSize: 17, fontWeight: '600' },
    gaugeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        gap: 16,
    },
    legendBlock: { gap: 10 },
    legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendRange: { fontSize: 12, width: 42 },
    legendLabel: { fontSize: 13, fontWeight: '500' },
    timelineHeader: { paddingTop: 4 },
    timelineList: { gap: 8 },
    timelineItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        gap: 10,
    },
    timelineLeft: { width: 80 },
    timelineTime: { fontSize: 11 },
    timelineLabel: { fontSize: 13, fontWeight: '500', marginTop: 2 },
    barTrack: {
        flex: 1,
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
    },
    barFill: { height: 8, borderRadius: 4 },
    barScore: { fontSize: 13, fontWeight: '700', width: 28, textAlign: 'right' },
    emptyBox: {
        borderRadius: 16,
        padding: 28,
        alignItems: 'center',
        gap: 10,
    },
    emptyEmoji: { fontSize: 40 },
    emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
