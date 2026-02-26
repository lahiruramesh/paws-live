import React, { useEffect, useState } from 'react';
import s from './Landing.module.css';

const TESTIMONIALS = [
    {
        name: 'Sarah M.', breed: 'Golden Retriever parent',
        text: 'The Nova Sonic feature is incredible — Max calms down instantly when he hears my voice through the app even when I\'m miles away.',
        before: 82, after: 18,
        avatar: '👩‍💼',
    },
    {
        name: 'James K.', breed: 'Husky parent',
        text: 'I caught Luna getting into the trash in real-time thanks to the AI detection. The instant alert saved our kitchen!',
        before: 70, after: 12,
        avatar: '👨‍💻',
    },
    {
        name: 'Priya R.', breed: 'Bengal Cat parent',
        text: 'The stress dashboard showed me that Chai is genuinely anxious when I leave. Now I use voice messages and the data shows a 78% reduction.',
        before: 91, after: 22,
        avatar: '👩‍🔬',
    },
];

export function Landing({ onEnterDashboard }: { onEnterDashboard: () => void }) {
    const [activeTestimonial, setActiveTestimonial] = useState(0);
    const [scrollY, setScrollY] = useState(0);

    useEffect(() => {
        const onScroll = () => setScrollY(window.scrollY);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Auto-rotate testimonials
    useEffect(() => {
        const id = setInterval(() => setActiveTestimonial((i) => (i + 1) % TESTIMONIALS.length), 5000);
        return () => clearInterval(id);
    }, []);

    const t = TESTIMONIALS[activeTestimonial];

    return (
        <div className={s.page}>
            {/* ── Navbar ─────────────────────────────────────────────────────── */}
            <nav className={`${s.nav} ${scrollY > 30 ? s.navScrolled : ''}`}>
                <div className={s.navBrand}>
                    <span className={s.navLogo}>🐾</span>
                    <span className={s.navName}>Paws<strong>Live</strong></span>
                </div>
                <div className={s.navLinks}>
                    <a href="#features" className={s.navLink}>Features</a>
                    <a href="#proof" className={s.navLink}>Reviews</a>
                    <a href="#tech" className={s.navLink}>Technology</a>
                </div>
                <button className={s.navCta} onClick={onEnterDashboard}>Open Dashboard</button>
            </nav>

            {/* ── Hero ───────────────────────────────────────────────────────── */}
            <section className={s.hero}>
                {/* Left */}
                <div className={s.heroLeft}>
                    <div className={s.heroBadge}>🚀 Powered by Amazon Nova AI</div>
                    <h1 className={s.heroHeadline}>
                        Never Miss<br />a Moment.<br />
                        <em>Never Leave<br />Them Alone.</em>
                    </h1>
                    <p className={s.heroSub}>
                        Real-time AI pet monitoring that detects behaviour, calms anxiety,<br />
                        and sends you daily highlight reels — all from a single dashboard.
                    </p>
                    <div className={s.heroActions}>
                        <button className={s.ctaPrimary} onClick={onEnterDashboard}>
                            🎯 Start Your 24/7 AI Sitter
                        </button>
                        <button className={s.ctaSecondary}>▶ Watch Demo</button>
                    </div>
                    <div className={s.heroBadges}>
                        <span className={s.minibadge}>✓ Free 14-day trial</span>
                        <span className={s.miniবাdge}>✓ No credit card needed</span>
                        <span className={s.miniبадge}>✓ Cancel anytime</span>
                    </div>
                    {/* Stats row */}
                    <div className={s.heroStats}>
                        {[['50K+', 'Pets Monitored'], ['< 500ms', 'Voice Response'], ['99.9%', 'Uptime SLA']].map(([n, l]) => (
                            <div key={l} className={s.statItem}>
                                <span className={s.statNum}>{n}</span>
                                <span className={s.statLbl}>{l}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right — 3D mockup */}
                <div className={s.heroRight}>
                    {/* Decorative orbs */}
                    <div className={s.orb1} />
                    <div className={s.orb2} />
                    {/* Laptop shell */}
                    <div className={s.laptopShell}>
                        <div className={s.laptopScreen}>
                            <div className={s.fakeUI}>
                                <div className={s.fakeNav} />
                                <div className={s.fakeMain}>
                                    <div className={s.fakeVideoFeed}>
                                        <span className={s.fakeLive}>● LIVE</span>
                                        <span className={s.fakePet}>🐕</span>
                                        <div className={s.fakeBadge}>Eating · 8min</div>
                                    </div>
                                    <div className={s.fakeRight}>
                                        {['🔊 Barking detected', '😴 Nap started', '🍽️ Eating'].map((ev) => (
                                            <div key={ev} className={s.fakeEvent}>{ev}</div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className={s.laptopBase} />
                    </div>
                    {/* Floating phone */}
                    <div className={s.phoneFloat}>
                        <div className={s.phoneScreen}>
                            <div className={s.phoneHeader}>📡 Live</div>
                            <div className={s.phoneVideo}>🐕</div>
                            <div className={s.phonePtt}>🎙️ Hold to Talk</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Asymmetric divider ─────────────────────────────────────────── */}
            <div className={s.divider1}>
                <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
                    <path d="M0,40 C360,80 720,0 1440,60 L1440,80 L0,80 Z" fill="#FFF8D0" />
                </svg>
            </div>

            {/* ── Feature Grid ───────────────────────────────────────────────── */}
            <section id="features" className={s.features}>
                <h2 className={s.sectionTitle}>AI Features Built on AWS</h2>
                <p className={s.sectionSub}>Three pillars of the most intelligent pet camera ever made.</p>

                <div className={s.featureGrid}>
                    {/* Nova Pro Vision */}
                    <div className={s.featureCard}>
                        <div className={s.featureIcon}>
                            <svg viewBox="0 0 60 60" width="60" height="60">
                                <circle cx="30" cy="30" r="28" fill="none" stroke="#FF7F50" strokeWidth="2" strokeDasharray="6 3" />
                                <circle cx="30" cy="30" r="18" fill="none" stroke="#FF7F50" strokeWidth="1.5" opacity="0.5" />
                                <circle cx="30" cy="30" r="8" fill="#FF7F50" opacity="0.8" />
                                <path d="M22 22 L38 38 M38 22 L22 38" stroke="#FF7F50" strokeWidth="1" opacity="0.4" />
                            </svg>
                        </div>
                        <div className={s.featureBadge}>Amazon Nova Pro</div>
                        <h3 className={s.featureName}>Nova Pro Vision</h3>
                        <p className={s.featureDesc}>
                            Multimodal AI analyses each frame to detect barking, sleeping, eating, and anxiety patterns — with a pet-behaviourist-grade system prompt.
                        </p>
                        <div className={s.featureTags}>
                            {['Behaviour Detection', 'Stress Scoring', 'Real-time'].map((t) => (
                                <span key={t} className={s.tag}>{t}</span>
                            ))}
                        </div>
                    </div>

                    {/* Nova Sonic */}
                    <div className={`${s.featureCard} ${s.featureCardHighlight}`}>
                        <div className={s.featureIcon}>
                            <svg viewBox="0 0 60 60" width="60" height="60">
                                {[8, 14, 22, 30].map((h, i) => (
                                    <rect key={i} x={10 + i * 12} y={30 - h / 2} width="8" height={h} rx="4" fill="#FF7F50" opacity={0.4 + i * 0.15}>
                                        <animate attributeName="height" values={`${h};${h * 2.2};${h}`} dur={`${0.6 + i * 0.15}s`} repeatCount="indefinite" />
                                    </rect>
                                ))}
                            </svg>
                        </div>
                        <div className={s.featureBadge}>Amazon Nova Sonic</div>
                        <h3 className={s.featureName}>Sonic Presence</h3>
                        <p className={s.featureDesc}>
                            Stream your voice to your pet in under 500ms using response-streaming Lambda. Warm, calming voice synthesis calms separation anxiety instantly.
                        </p>
                        <div className={s.featureTags}>
                            {['< 500ms TTFB', 'Voice Cloning', 'Stress Reduction'].map((t) => (
                                <span key={t} className={s.tag}>{t}</span>
                            ))}
                        </div>
                    </div>

                    {/* Nova Reels */}
                    <div className={s.featureCard}>
                        <div className={s.featureIcon} style={{ fontSize: 48, textAlign: 'center' as const }}>🎬</div>
                        <div className={s.featureBadge}>S3 + Kinesis Video</div>
                        <h3 className={s.featureName}>Nova Reel Highlights</h3>
                        <p className={s.featureDesc}>
                            Daily AI-curated highlights show the best moments — the morning zoomies, dinner happiness, and afternoon naps — in a shareable video card format.
                        </p>
                        <div className={`${s.videoCard}`}>
                            <div className={s.videoCardThumb}>
                                <span style={{ fontSize: 32 }}>🐕</span>
                                <span className={s.videoCardPlay}>▶</span>
                            </div>
                            <div className={s.videoCardMeta}>
                                <span className={s.videoCardTitle}>🎭 Best of Today</span>
                                <span className={s.videoCardTime}>3 highlights · 4:22</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Asymmetric divider 2 ───────────────────────────────────────── */}
            <div className={s.divider2}>
                <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
                    <path d="M0,20 C480,80 960,0 1440,40 L1440,80 L0,80 Z" fill="#FFFDD0" />
                </svg>
            </div>

            {/* ── Social Proof ───────────────────────────────────────────────── */}
            <section id="proof" className={s.proof}>
                <h2 className={s.sectionTitle}>Pet Parents Love It</h2>
                <p className={s.sectionSub}>Verified behaviour improvements measured by our AI stress-level system.</p>

                <div className={s.testimonialLayout}>
                    <div className={s.testimonialCard}>
                        <div className={s.testimonialMeta}>
                            <span className={s.testimonialAvatar}>{t.avatar}</span>
                            <div>
                                <strong>{t.name}</strong>
                                <div className={s.testimonialBreed}>{t.breed}</div>
                            </div>
                        </div>
                        <p className={s.testimonialText}>"{t.text}"</p>

                        {/* Before/After stress chart */}
                        <div className={s.beforeAfter}>
                            <span className={s.baLabel}>Stress Before/After</span>
                            <div className={s.baRow}>
                                <span className={s.baTag}>Before</span>
                                <div className={s.baTrack}>
                                    <div className={s.baFill} style={{ width: `${t.before}%`, background: '#F85149' }} />
                                </div>
                                <span className={s.baNum} style={{ color: '#F85149' }}>{t.before}</span>
                            </div>
                            <div className={s.baRow}>
                                <span className={s.baTag}>After</span>
                                <div className={s.baTrack}>
                                    <div className={s.baFill} style={{ width: `${t.after}%`, background: '#3FB950' }} />
                                </div>
                                <span className={s.baNum} style={{ color: '#3FB950' }}>{t.after}</span>
                            </div>
                        </div>
                    </div>

                    <div className={s.testimonialDots}>
                        {TESTIMONIALS.map((_, i) => (
                            <button
                                key={i}
                                className={`${s.dot} ${i === activeTestimonial ? s.dotActive : ''}`}
                                onClick={() => setActiveTestimonial(i)}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Tech Section ───────────────────────────────────────────────── */}
            <section id="tech" className={s.tech}>
                <div className={s.techInner}>
                    <p className={s.techLabel}>Enterprise-grade infrastructure</p>
                    <h2 className={s.techTitle}>Built on AWS</h2>
                    <div className={s.awsIcons}>
                        {[
                            { name: 'Bedrock', icon: '🧠', desc: 'Nova Pro · Nova Sonic' },
                            { name: 'Kinesis', icon: '📡', desc: 'Video streaming' },
                            { name: 'Lambda', icon: '⚡', desc: 'Serverless AI' },
                            { name: 'S3', icon: '🗄️', desc: 'Reel storage' },
                            { name: 'IAM', icon: '🔐', desc: 'Zero-trust security' },
                        ].map((aws) => (
                            <div key={aws.name} className={s.awsItem}>
                                <span className={s.awsIcon}>{aws.icon}</span>
                                <span className={s.awsName}>{aws.name}</span>
                                <span className={s.awsDesc}>{aws.desc}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA Footer ─────────────────────────────────────────────────── */}
            <section className={s.ctaSection}>
                <h2 className={s.ctaHeadline}>Your pet misses you right now.</h2>
                <p className={s.ctaSub}>Join 50,000+ pet parents giving their companions the gift of presence.</p>
                <button className={s.ctaPrimary} onClick={onEnterDashboard}>
                    🎯 Start Your 24/7 AI Sitter — Free
                </button>
            </section>

            {/* Footer */}
            <footer className={s.footer}>
                <span>🐾 PawsLive — Built with Amazon Nova AI</span>
                <span>© 2026 All rights reserved</span>
            </footer>
        </div>
    );
}
