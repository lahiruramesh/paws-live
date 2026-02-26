import React, { useCallback, useEffect, useRef, useState } from 'react';
import s from './Dashboard.module.css';

// ── Types ──────────────────────────────────────────────────────────────────────
interface ActivityEvent {
    id: string;
    time: string;
    type: 'bark' | 'movement' | 'eating' | 'sleeping' | 'distressed' | 'idle';
    label: string;
    confidence: number;
    cameraId: string;
}

interface NovaReel {
    id: string;
    thumbnailColor: string; // placeholder colour
    duration: string;
    date: string;
    label: string;
}

type NavItem = 'streams' | 'reels' | 'analytics' | 'config';

// ── Mock data streamer (replaces live API when not connected) ──────────────────
const MOCK_EVENTS: Omit<ActivityEvent, 'id' | 'time'>[] = [
    { type: 'bark', label: 'Dog is barking', confidence: 0.92, cameraId: 'cam-1' },
    { type: 'sleeping', label: 'Pet is sleeping soundly', confidence: 0.88, cameraId: 'cam-1' },
    { type: 'eating', label: 'Pet is eating', confidence: 0.95, cameraId: 'cam-2' },
    { type: 'movement', label: 'Movement detected', confidence: 0.76, cameraId: 'cam-1' },
    { type: 'distressed', label: 'Signs of anxiety detected', confidence: 0.81, cameraId: 'cam-2' },
    { type: 'idle', label: 'Pet is resting', confidence: 0.90, cameraId: 'cam-1' },
];

const MOCK_REELS: NovaReel[] = [
    { id: '1', thumbnailColor: '#1a3a3a', duration: '1:23', date: 'Today', label: '🐕 Morning Zoomies' },
    { id: '2', thumbnailColor: '#1a2a3a', duration: '0:45', date: 'Today', label: '😴 Nap Marathon' },
    { id: '3', thumbnailColor: '#2a1a3a', duration: '2:11', date: 'Yesterday', label: '🍖 Dinner Time' },
    { id: '4', thumbnailColor: '#1a3a2a', duration: '0:38', date: 'Yesterday', label: '🎾 Fetch Session' },
];

// ── Helpers ────────────────────────────────────────────────────────────────────
function statusColor(type: ActivityEvent['type']): string {
    const map: Record<ActivityEvent['type'], string> = {
        bark: '#F85149', distressed: '#F85149',
        movement: '#D29922', eating: '#3FB950',
        sleeping: '#008080', idle: '#6E7681',
    };
    return map[type] ?? '#6E7681';
}

function statusEmoji(type: ActivityEvent['type']): string {
    const map: Record<ActivityEvent['type'], string> = {
        bark: '🔊', distressed: '😟', movement: '🏃', eating: '🍽️', sleeping: '😴', idle: '💤',
    };
    return map[type] ?? '📡';
}

// ── Nav items ──────────────────────────────────────────────────────────────────
const NAV: { id: NavItem; icon: string; label: string }[] = [
    { id: 'streams', icon: '📡', label: 'Active Streams' },
    { id: 'reels', icon: '🎬', label: 'Historical Reels' },
    { id: 'analytics', icon: '🧠', label: 'Health Analytics' },
    { id: 'config', icon: '⚙️', label: 'System Config' },
];

// ── Dashboard component ────────────────────────────────────────────────────────
export function Dashboard({ onGoHome }: { onGoHome: () => void }) {
    const [activeNav, setActiveNav] = useState<NavItem>('streams');
    const [nightVision, setNightVision] = useState(false);
    const [events, setEvents] = useState<ActivityEvent[]>([]);
    const [speaking, setSpeaking] = useState<string | null>(null);
    const [streamActive, setStreamActive] = useState(true);

    // Detection overlay state
    const [detection, setDetection] = useState({ label: 'Eating', duration: '12min', status: 'Calm', stress: 18 });

    const eventIdRef = useRef(0);

    // ── Simulate incoming AI events ────────────────────────────────────────────
    useEffect(() => {
        const interval = setInterval(() => {
            const base = MOCK_EVENTS[Math.floor(Math.random() * MOCK_EVENTS.length)];
            const event: ActivityEvent = {
                ...base,
                id: String(++eventIdRef.current),
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            };
            setEvents((prev) => [event, ...prev].slice(0, 40));

            // Update detection overlay with latest
            setDetection({
                label: base.label.split(' ').slice(2).join(' ') || base.label,
                duration: `${Math.floor(Math.random() * 20) + 1}min`,
                status: base.type === 'bark' || base.type === 'distressed' ? 'Alert' : 'Calm',
                stress: base.type === 'distressed' ? 75 : base.type === 'bark' ? 55 : 18,
            });
        }, 3200);
        return () => clearInterval(interval);
    }, []);

    // ── Speak via Nova Sonic ───────────────────────────────────────────────────
    const handleSpeak = useCallback(async (event: ActivityEvent) => {
        if (speaking) return;
        const text = `Hey buddy, I can see you. ${event.type === 'bark' ? "It's okay, I'll be home soon." : 'You\'re doing great!'}`;
        setSpeaking(event.id);
        try {
            await fetch('/api/nova-sonic/synthesize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, petName: 'Pet' }),
            });
        } catch { /* fallback: no audio */ }
        setTimeout(() => setSpeaking(null), 3000);
    }, [speaking]);

    const stressColor = detection.stress > 60 ? '#F85149' : detection.stress > 35 ? '#D29922' : '#3FB950';

    return (
        <div className={s.workspace}>
            {/* ── Left Sidebar ─────────────────────────────────────────────────── */}
            <aside className={s.sidebar}>
                <div className={s.logo} onClick={onGoHome}>
                    <span className={s.logoMark}>🐾</span>
                    <span className={s.logoText}>Paws<em>Live</em></span>
                </div>

                <nav className={s.nav}>
                    {NAV.map((item) => (
                        <button
                            key={item.id}
                            className={`${s.navItem} ${activeNav === item.id ? s.navItemActive : ''}`}
                            onClick={() => setActiveNav(item.id)}
                        >
                            <span className={s.navIcon}>{item.icon}</span>
                            <span className={s.navLabel}>{item.label}</span>
                            {item.id === 'streams' && streamActive && <span className={s.livePip} />}
                        </button>
                    ))}
                </nav>

                <div className={s.sidebarFoot}>
                    <div className={s.cameraList}>
                        <p className={s.cameraListTitle}>Connected</p>
                        {['Living Room', 'Kitchen'].map((cam) => (
                            <div key={cam} className={s.cameraRow}>
                                <span className={s.camDot} />
                                <span>{cam}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </aside>

            {/* ── Center Stage ─────────────────────────────────────────────────── */}
            <main className={s.center}>
                <div className={s.viewportHeader}>
                    <div className={s.viewportTitle}>
                        <span className={s.liveTag}>● LIVE</span>
                        <span>Living Room Camera</span>
                    </div>
                    <label className={s.nightToggle}>
                        <span>Night Vision</span>
                        <div
                            className={`${s.toggle} ${nightVision ? s.toggleOn : ''}`}
                            onClick={() => setNightVision((v) => !v)}
                        >
                            <div className={s.toggleThumb} />
                        </div>
                    </label>
                </div>

                {/* WebRTC Viewport */}
                <div className={`${s.viewport} ${nightVision ? s.nightMode : ''}`}>
                    {/* Simulated video feed grid */}
                    <div className={s.videoPlaceholder}>
                        <div className={s.scanLine} />
                        <div className={s.crosshair}>
                            <div className={s.crossV} /><div className={s.crossH} />
                        </div>
                        <span className={s.noFeedText}>
                            {nightVision ? '🌙 Night Vision Active' : '📡 Awaiting WebRTC Stream'}
                        </span>
                    </div>

                    {/* Nova Pro detection overlay */}
                    <div className={s.overlay}>
                        <div className={`${s.detectionBadge} glass`}>
                            <span className={s.detIcon}>🍽️</span>
                            <div>
                                <div className={s.detLabel}>Eating</div>
                                <div className={s.detTime}>{detection.duration}</div>
                            </div>
                        </div>

                        <div className={`${s.statusBadge} glass`}>
                            <div className={s.statusDot} style={{ background: stressColor }} />
                            <span style={{ color: stressColor }}>Status: {detection.status}</span>
                        </div>

                        <div className={`${s.stressBar} glass`}>
                            <span className={s.stressLabel}>Stress</span>
                            <div className={s.stressTrack}>
                                <div
                                    className={s.stressFill}
                                    style={{ width: `${detection.stress}%`, background: stressColor }}
                                />
                            </div>
                            <span className={s.stressVal} style={{ color: stressColor }}>{detection.stress}</span>
                        </div>
                    </div>
                </div>

                {/* Waveform bar */}
                <div className={`${s.waveformBar} glass`}>
                    <span className={s.waveLabel}>🎙️ Nova Sonic Channel</span>
                    <div className={s.waveContainer}>
                        {Array.from({ length: 32 }, (_, i) => (
                            <div
                                key={i}
                                className={s.wavebar}
                                style={{
                                    height: `${Math.abs(Math.sin(i * 0.5 + Date.now() / 1000)) * 80 + 10}%`,
                                    animationDelay: `${i * 40}ms`,
                                }}
                            />
                        ))}
                    </div>
                    <span className={s.waveLabel}>Ready</span>
                </div>
            </main>

            {/* ── Right Sidebar — Activity Feed ─────────────────────────────────── */}
            <aside className={s.rightPanel}>
                <div className={s.feedHeader}>
                    <h3 className={s.feedTitle}>Live Activity Agent</h3>
                    <span className={s.feedCount}>{events.length}</span>
                </div>

                <div className={s.feedScroll}>
                    {events.length === 0 && (
                        <div className={s.feedEmpty}>Waiting for AI detections…</div>
                    )}
                    {events.map((ev) => (
                        <div key={ev.id} className={`${s.feedCard} glass`}>
                            <div className={s.feedCardTop}>
                                <span className={s.feedEmoji}>{statusEmoji(ev.type)}</span>
                                <div className={s.feedInfo}>
                                    <span className={s.feedLabel}>{ev.label}</span>
                                    <span className={s.feedMeta}>
                                        <span style={{ color: statusColor(ev.type) }} className={s.feedConf}>
                                            {Math.round(ev.confidence * 100)}%
                                        </span>
                                        {' · '}{ev.time}
                                    </span>
                                </div>
                            </div>
                            <div className={s.feedActions}>
                                {(ev.type === 'bark' || ev.type === 'distressed') && (
                                    <button
                                        className={`${s.actionBtn} ${s.actionBtnPrimary}`}
                                        onClick={() => handleSpeak(ev)}
                                        disabled={speaking === ev.id}
                                    >
                                        {speaking === ev.id ? '🔊 Speaking…' : '🔊 Play Calm Voice'}
                                    </button>
                                )}
                                <button className={s.actionBtn}>✅ Ack</button>
                            </div>
                        </div>
                    ))}
                </div>
            </aside>

            {/* ── Bottom Dock — Nova Reels ───────────────────────────────────────── */}
            <footer className={s.dock}>
                <div className={s.dockHeader}>
                    <span className={s.dockTitle}>🎬 Nova Reel Highlights</span>
                    <button className={s.shareBtn}>📤 Share to Social</button>
                </div>
                <div className={s.reelRow}>
                    {MOCK_REELS.map((reel) => (
                        <div key={reel.id} className={s.reelCard} style={{ background: reel.thumbnailColor }}>
                            <div className={s.reelPlay}>▶</div>
                            <div className={s.reelMeta}>
                                <span className={s.reelLabel}>{reel.label}</span>
                                <span className={s.reelTime}>{reel.duration} · {reel.date}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </footer>
        </div>
    );
}
