import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Send, Radio, Lock, Zap, AlertTriangle, Eye, EyeOff,
    ArrowRight, Sparkles, Shield, Activity, Atom, Play, Pause, RefreshCw
} from 'lucide-react';
import { recordSession } from '../services/api';

const QUANTUM_SYMBOLS = ['|↑⟩', '|→⟩', '|↗⟩', '|↖⟩', '|0⟩', '|1⟩', '|+⟩', '|-⟩'];

export default function Home() {
    const navigate = useNavigate();
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    // --- Core Simulator Settings ---
    const [simMode, setSimMode] = useState<'stream' | 'manual'>('stream'); // Mode selector
    const [keyLength, setKeyLength] = useState(100);
    const [loading, setLoading] = useState(false);

    // --- Combined Live Simulation State ---
    const [isStreaming, setIsStreaming] = useState(true);
    const [fiberLength, setFiberLength] = useState(12); // km (0 to 50 km)
    const [eveInterceptionRate, setEveInterceptionRate] = useState(50); // % (0 to 100%)
    const [isEveTapped, setIsEveTapped] = useState(false); // Hover tap state
    const [isClampLocked, setIsClampLocked] = useState(false); // Lock clamp state
    const [qber, setQber] = useState(0.035);
    const [isSecure, setIsSecure] = useState(true);
    const [description, setDescription] = useState("Quantum channel active. Stream nominal.");
    const [aliceKey, setAliceKey] = useState<string>("110100101100...");
    const [qberHistory, setQberHistory] = useState<number[]>(Array(30).fill(0.035));
    const [livePhotons, setLivePhotons] = useState<Array<{ id: number; symbol: string; bit: string; status: 'secure' | 'interrupted' }>>([]);

    // --- Tracks Mouse Hover Coordinate on Fiber Line for Hover Glow ---
    const fiberRef = useRef<HTMLDivElement>(null);
    const [fiberHoverX, setFiberHoverX] = useState(0);
    const lastStreamLogAtRef = useRef<number>(0);
    const lastStreamSecureRef = useRef<boolean | null>(null);

    // --- Tracking Global Mouse for Background Glow ---
    useEffect(() => {
        const handleMouse = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
        window.addEventListener('mousemove', handleMouse);
        return () => window.removeEventListener('mousemove', handleMouse);
    }, []);

    // --- Interactive Mouse Tap Fiber Coordinate Capture ---
    const handleFiberMouseMove = (e: React.MouseEvent) => {
        if (fiberRef.current) {
            const rect = fiberRef.current.getBoundingClientRect();
            setFiberHoverX(e.clientX - rect.left);
        }
    };

    // --- Real-time Stream Interval Loop ---
    useEffect(() => {
        if (simMode !== 'stream' || !isStreaming) return;

        const interval = setInterval(() => {
            const isTapActive = isEveTapped || isClampLocked;
            
            // 1. Calculate base noise from fiber length (~0.28% error per km)
            const baseNoise = fiberLength * 0.0028;
            
            // 2. Calculate Eve's disturbance: if tapping, Eve adds up to 25% error at 100% intercept intensity
            const eveDisturbance = isTapActive ? (eveInterceptionRate / 100) * 0.25 : 0;
            
            // 3. Add random noise jitter to look realistic
            const jitter = (Math.random() - 0.5) * 0.015;
            
            // 4. Sum up and cap QBER
            const calculatedQber = Math.max(0.005, Math.min(0.5, baseNoise + eveDisturbance + jitter));
            setQber(calculatedQber);

            const secure = calculatedQber <= 0.11;
            setIsSecure(secure);

            // 5. Update live sieved keys
            if (secure) {
                const newBits = Array(3).fill(0).map(() => Math.random() > 0.5 ? '1' : '0').join('');
                setAliceKey(prev => {
                    const clean = prev.includes('DISCARDED') ? '' : prev.replace(/\./g, '');
                    return ((clean + newBits).slice(-20)) + '...';
                });
            } else {
                setAliceKey("DISCARDED (BREACH)");
            }

            // 6. Update Status Descriptions
            if (isTapActive) {
                if (secure) {
                    setDescription(`⚠️ Active Eavesdropping (Rate: ${eveInterceptionRate}%). QBER: ${(calculatedQber * 100).toFixed(2)}% remains below 11.0% safety limit.`);
                } else {
                    setDescription(`🚨 BREACH! Active Eavesdropping detected. QBER: ${(calculatedQber * 100).toFixed(2)}% exceeds threshold. Session keys discarded.`);
                }
            } else {
                if (secure) {
                    setDescription(`✓ Channel secure (QBER: ${(calculatedQber * 100).toFixed(2)}%). Key stream running nominally.`);
                } else {
                    setDescription(`⚠️ High noise (QBER: ${(calculatedQber * 100).toFixed(2)}%). Physical attenuation exceeds maximum limits.`);
                }
            }

            // 7. Push QBER to History
            setQberHistory(prev => [...prev.slice(1), calculatedQber]);

            // 8. Generate dynamic photons for visual flow
            const newPhotons = Array(5).fill(0).map((_, i) => ({
                id: Math.random() + i,
                symbol: QUANTUM_SYMBOLS[Math.floor(Math.random() * QUANTUM_SYMBOLS.length)],
                bit: Math.random() > 0.5 ? '1' : '0',
                status: isTapActive && (Math.random() * 100 < eveInterceptionRate) ? 'interrupted' as const : 'secure' as const
            }));
            setLivePhotons(newPhotons);

            // 9. Persist throttled live-stream snapshots to Firestore via backend
            const now = Date.now();
            const isFirstLog = lastStreamLogAtRef.current === 0;
            const enteredBreach = !secure && lastStreamSecureRef.current === true && now - lastStreamLogAtRef.current >= 3000;
            const intervalElapsed = now - lastStreamLogAtRef.current >= 15000;
            lastStreamSecureRef.current = secure;

            if (isFirstLog || enteredBreach || intervalElapsed) {
                lastStreamLogAtRef.current = now;
                recordSession({
                    key_length: keyLength,
                    qber: calculatedQber,
                    is_secure: secure,
                    eve_present: isTapActive,
                }).catch((err) => console.error('Failed to record stream session:', err));
            }

        }, 700);

        return () => clearInterval(interval);
    }, [simMode, isStreaming, fiberLength, eveInterceptionRate, isEveTapped, isClampLocked, keyLength]);

    // --- Manual Simulation Handlers (Original Mode) ---
    const handleManualSimulation = async () => {
        setLoading(true);
        await new Promise((resolve) => setTimeout(resolve, 1800));

        const isTapActive = isClampLocked || isEveTapped;
        const simQber = isTapActive
            ? (fiberLength * 0.0028) + (eveInterceptionRate / 100) * 0.25 + (Math.random() * 0.03)
            : (fiberLength * 0.0028) + (0.01 + Math.random() * 0.02);

        const finalQber = Math.max(0.005, Math.min(0.5, simQber));
        setQber(finalQber);

        const secure = finalQber <= 0.11;
        setIsSecure(secure);

        if (secure) {
            setAliceKey(Array(16).fill(0).map(() => Math.random() > 0.5 ? '1' : '0').join('') + '...');
            setDescription(`✓ Protocol complete. Key established successfully at QBER: ${(finalQber * 100).toFixed(2)}%.`);
        } else {
            setAliceKey("DISCARDED (BREACH)");
            setDescription(`🚨 Security alert. QBER: ${(finalQber * 100).toFixed(2)}% breached 11% threshold.`);
        }

        setQberHistory(prev => [...prev.slice(1), finalQber]);

        try {
            await recordSession({
                key_length: keyLength,
                qber: finalQber,
                is_secure: secure,
                eve_present: isTapActive,
            });
        } catch (err) {
            console.error('Failed to record session:', err);
        } finally {
            setLoading(false);
        }
    };

    // --- Reset Simulator ---
    const handleReset = () => {
        setQber(0.03);
        setAliceKey("110100101100...");
        setIsSecure(true);
        setDescription("Simulator reset. Ready.");
        setQberHistory(Array(30).fill(0.03));
        setLivePhotons([]);
        setIsClampLocked(false);
        setIsEveTapped(false);
    };

    // --- Render SVG Chart for rolling QBER ---
    const renderRollingChart = () => {
        const w = 600;
        const h = 120;
        const maxQ = 0.35; // y-axis represents 35% QBER max
        
        const pts = qberHistory.map((val, i) => {
            const x = (i / (qberHistory.length - 1)) * w;
            const y = h - (val / maxQ) * h;
            return `${x},${y}`;
        }).join(' ');

        const threshY = h - (0.11 / maxQ) * h;

        return (
            <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: '100px', overflow: 'visible' }}>
                <defs>
                    <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={isSecure ? "#00FFB3" : "#FF0055"} stopOpacity="0.25" />
                        <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                    </linearGradient>
                </defs>
                {/* 11% Threshold Grid line */}
                <line x1="0" y1={threshY} x2={w} y2={threshY} stroke="#FF0055" strokeWidth="1" strokeDasharray="5,5" opacity="0.8" />
                <text x="5" y={threshY - 5} fill="#FF0055" fontSize="9" fontFamily="monospace" fontWeight="bold">
                    THRESHOLD (11.0%)
                </text>
                
                {/* Area under curve */}
                <path d={`M 0,${h} L ${pts} L ${w},${h} Z`} fill="url(#chart-glow)" />

                {/* Line Path */}
                <polyline fill="none" stroke={isSecure ? "#00FFB3" : "#FF0055"} strokeWidth="2" points={pts} style={{ transition: 'stroke 0.3s' }} />
            </svg>
        );
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(180deg, #0a0a0f 0%, #050510 50%, #0a0a1a 100%)',
            color: '#fff',
            fontFamily: "'Inter', -apple-system, sans-serif",
            overflow: 'hidden',
            position: 'relative',
        }}>
            {/* Animated Cyber Background */}
            <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `
                        linear-gradient(rgba(0, 255, 179, 0.02) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(0, 255, 179, 0.02) 1px, transparent 1px)
                    `,
                    backgroundSize: '80px 80px',
                    transform: 'perspective(500px) rotateX(60deg)',
                    transformOrigin: 'center top',
                }} />

                {/* Glowing Background Blobs */}
                <motion.div
                    animate={{ x: [0, 60, 0], y: [0, -40, 0], scale: [1, 1.2, 1] }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                    style={{
                        position: 'absolute',
                        top: '15%',
                        left: '15%',
                        width: '450px',
                        height: '450px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(0, 255, 179, 0.12) 0%, transparent 60%)',
                        filter: 'blur(60px)',
                    }}
                />
                <motion.div
                    animate={{ x: [0, -60, 0], y: [0, 40, 0], scale: [1, 1.1, 1] }}
                    transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    style={{
                        position: 'absolute',
                        top: '45%',
                        right: '15%',
                        width: '350px',
                        height: '350px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 60%)',
                        filter: 'blur(60px)',
                    }}
                />
            </div>

            {/* Cursor Glow */}
            <div style={{
                position: 'fixed',
                left: mousePos.x - 200,
                top: mousePos.y - 200,
                width: 400,
                height: 400,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(0, 255, 179, 0.06) 0%, transparent 70%)',
                pointerEvents: 'none',
                zIndex: 1,
            }} />

            {/* ===== HERO SECTION ===== */}
            <section style={{
                position: 'relative',
                minHeight: '80vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px 24px',
                zIndex: 10,
            }}>
                <div style={{ maxWidth: '1000px', textAlign: 'center' }}>
                    {/* Glowing active badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '10px 20px',
                            borderRadius: '50px',
                            background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
                            border: '1px solid rgba(0, 255, 179, 0.4)',
                            boxShadow: '0 0 30px rgba(0, 255, 179, 0.3)',
                            marginBottom: '28px',
                        }}
                    >
                        <Sparkles size={16} color="#00FFB3" />
                        <span style={{ fontSize: '12px', fontFamily: 'monospace', color: '#00FFB3', letterSpacing: '2px', fontWeight: 'bold' }}>
                            REAL-TIME SIMULATOR ACTIVE
                        </span>
                    </motion.div>

                    <h1 style={{
                        fontSize: 'clamp(50px, 8vw, 100px)',
                        fontWeight: 900,
                        margin: 0,
                        background: 'linear-gradient(135deg, #00FFB3 0%, #8B5CF6 50%, #00FFB3 100%)',
                        backgroundSize: '200% 200%',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        textShadow: '0 0 80px rgba(0, 255, 179, 0.3)',
                        letterSpacing: '-1.5px',
                        marginBottom: '1rem'
                    }}>
                        QSecure Core
                    </h1>
                    <p style={{
                        fontSize: 'clamp(20px, 3vw, 32px)',
                        fontWeight: 300,
                        color: 'rgba(255, 255, 255, 0.85)',
                        marginBottom: '20px',
                    }}>
                        Quantum Key Distribution & Interception Panel
                    </p>

                    <p style={{
                        fontSize: '15px',
                        fontFamily: 'monospace',
                        color: 'rgba(255, 255, 255, 0.45)',
                        maxWidth: '620px',
                        margin: '0 auto 36px auto',
                        lineHeight: 1.7
                    }}>
                        Experience BB84 quantum security. Tap the optical fiber line to simulate eavesdropping, or adjust parameters to analyze decoherence limits.
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
                        <button
                            onClick={() => document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth' })}
                            style={{
                                padding: '16px 32px',
                                fontSize: '16px',
                                fontWeight: 700,
                                color: '#00FFB3',
                                background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.2) 0%, rgba(0, 255, 179, 0.08) 100%)',
                                border: '2px solid rgba(0, 255, 179, 0.5)',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                boxShadow: '0 0 30px rgba(0, 255, 179, 0.25)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}
                        >
                            <Zap size={18} />
                            Launch Dashboard
                        </button>
                    </div>
                </div>
            </section>

            {/* ===== REAL-TIME STATUS BAR ===== */}
            <section style={{
                position: 'sticky',
                top: 0,
                zIndex: 50,
                background: 'rgba(10, 10, 15, 0.95)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(0, 255, 179, 0.15)',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.4)',
            }}>
                <div style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    padding: '16px 24px',
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '40px',
                }}>
                    <StatusItem icon={<Shield size={18} />} label="Channel" value={isSecure ? "SECURE" : "BREACH"} color={isSecure ? '#00FFB3' : '#FF0055'} />
                    <StatusItem icon={<Activity size={18} />} label="QBER" value={`${(qber * 100).toFixed(2)}%`} color={qber > 0.11 ? '#FF0055' : '#00FFB3'} />
                    <StatusItem icon={<Lock size={18} />} label="Sieve State" value={simMode === 'stream' ? 'Continuous Stream' : 'Single Session'} color="#8B5CF6" />
                    <StatusItem icon={<AlertTriangle size={18} />} label="Eve Tap" value={(isEveTapped || isClampLocked) ? "ACTIVE" : "NONE"} color={(isEveTapped || isClampLocked) ? '#FF0055' : 'rgba(255,255,255,0.4)'} />
                </div>
            </section>

            {/* ===== MAIN SIMULATOR CONTROL PANEL ===== */}
            <section id="simulator" style={{ padding: '80px 24px', position: 'relative', zIndex: 10 }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                    
                    {/* Simulation mode switcher row */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        marginBottom: '40px',
                        gap: '12px'
                    }}>
                        <button
                            onClick={() => { setSimMode('stream'); handleReset(); }}
                            style={{
                                padding: '10px 20px',
                                border: '1px solid ' + (simMode === 'stream' ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)'),
                                background: simMode === 'stream' ? 'rgba(0, 255, 179, 0.1)' : 'rgba(0,0,0,0.3)',
                                color: simMode === 'stream' ? 'var(--color-primary)' : 'rgba(255,255,255,0.5)',
                                borderRadius: '8px',
                                fontWeight: 600,
                                fontSize: '13px',
                                fontFamily: 'monospace',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            ● LIVE STREAM MODE
                        </button>
                        <button
                            onClick={() => { setSimMode('manual'); handleReset(); }}
                            style={{
                                padding: '10px 20px',
                                border: '1px solid ' + (simMode === 'manual' ? 'var(--color-secondary)' : 'rgba(255,255,255,0.1)'),
                                background: simMode === 'manual' ? 'rgba(123, 97, 255, 0.15)' : 'rgba(0,0,0,0.3)',
                                color: simMode === 'manual' ? 'var(--color-secondary)' : 'rgba(255,255,255,0.5)',
                                borderRadius: '8px',
                                fontWeight: 600,
                                fontSize: '13px',
                                fontFamily: 'monospace',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            ⚙ SINGLE SESSION MODE
                        </button>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
                        gap: '32px',
                    }}>
                        {/* 1. SENDER: ALICE */}
                        <SimCard title="Alice" subtitle="Quantum Transmitter" icon={<Send size={24} />} color="#00FFB3">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {/* Configuration */}
                                <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <label style={{ display: 'block', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)' }}>KEY RESOLUTION (BITS)</span>
                                        <input
                                            type="number"
                                            value={keyLength}
                                            disabled={simMode === 'stream'}
                                            onChange={(e) => setKeyLength(Math.max(10, Math.min(500, parseInt(e.target.value) || 100)))}
                                            style={{
                                                marginTop: '6px',
                                                background: 'rgba(0,0,0,0.5)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                color: '#fff',
                                                opacity: simMode === 'stream' ? 0.5 : 1
                                            }}
                                        />
                                    </label>
                                    <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                                        {simMode === 'stream' ? '※ In Live Stream mode, bits are generated continuously.' : '※ Configure sieved seed key length.'}
                                    </p>
                                </div>

                                {/* Manual trigger buttons */}
                                {simMode === 'manual' ? (
                                    <button
                                        onClick={handleManualSimulation}
                                        disabled={loading}
                                        style={{
                                            width: '100%',
                                            padding: '16px',
                                            borderRadius: '12px',
                                            background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.25) 0%, rgba(0, 255, 179, 0.1) 100%)',
                                            border: '2px solid rgba(0, 255, 179, 0.6)',
                                            color: '#00FFB3',
                                            fontWeight: 'bold',
                                            fontSize: '15px',
                                            cursor: loading ? 'wait' : 'pointer'
                                        }}
                                    >
                                        {loading ? 'Sifting Keys...' : 'INITIATE KEY EXCHANGE'}
                                    </button>
                                ) : (
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button
                                            onClick={() => setIsStreaming(!isStreaming)}
                                            style={{
                                                flex: 1,
                                                padding: '14px',
                                                borderRadius: '10px',
                                                border: '1px solid ' + (isStreaming ? '#FF0055' : '#00FFB3'),
                                                background: isStreaming ? 'rgba(255,0,85,0.1)' : 'rgba(0,255,179,0.1)',
                                                color: isStreaming ? '#FF0055' : '#00FFB3',
                                                fontWeight: 'bold',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px'
                                            }}
                                        >
                                            {isStreaming ? <Pause size={16} /> : <Play size={16} />}
                                            {isStreaming ? 'PAUSE STREAM' : 'RESUME STREAM'}
                                        </button>
                                        <button
                                            onClick={handleReset}
                                            style={{
                                                padding: '14px',
                                                borderRadius: '10px',
                                                background: 'rgba(255,255,255,0.05)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                color: '#fff',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <RefreshCw size={16} />
                                        </button>
                                    </div>
                                )}

                                {/* Key preview block */}
                                <div style={{
                                    padding: '16px',
                                    borderRadius: '12px',
                                    background: 'rgba(0,0,0,0.4)',
                                    border: '1px solid rgba(0, 255, 179, 0.15)'
                                }}>
                                    <span style={{ fontSize: '10px', fontFamily: 'monospace', color: 'var(--color-primary)', display: 'block', marginBottom: '8px' }}>
                                        ALICE KEY SEED
                                    </span>
                                    <div style={{
                                        fontFamily: 'monospace',
                                        fontSize: '13px',
                                        color: aliceKey.includes('DISCARDED') ? '#FF0055' : '#00FFB3',
                                        wordBreak: 'break-all',
                                        background: 'rgba(0,0,0,0.3)',
                                        padding: '10px',
                                        borderRadius: '8px'
                                    }}>
                                        {aliceKey}
                                    </div>
                                </div>
                            </div>
                        </SimCard>

                        {/* 2. TRANSMISSION: QUANTUM CHANNEL */}
                        <SimCard title="Quantum Channel" subtitle="Interactive Optical Fiber" icon={<Radio size={24} />} color="#8B5CF6">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                
                                {/* INTERACTIVE HOVER TAP ZONE */}
                                <div style={{ textAlign: 'center' }}>
                                    <span style={{ fontSize: '10px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>
                                        Interactive Fiber Line (Hover to Tap)
                                    </span>
                                    
                                    <div
                                        ref={fiberRef}
                                        onMouseMove={handleFiberMouseMove}
                                        onMouseEnter={() => setIsEveTapped(true)}
                                        onMouseLeave={() => setIsEveTapped(false)}
                                        style={{
                                            width: '100%',
                                            height: '50px',
                                            position: 'relative',
                                            display: 'flex',
                                            alignItems: 'center',
                                            cursor: 'crosshair',
                                            borderRadius: '12px',
                                            background: (isEveTapped || isClampLocked) ? 'rgba(255, 0, 85, 0.04)' : 'rgba(255, 255, 255, 0.02)',
                                            border: '1px dashed ' + ((isEveTapped || isClampLocked) ? '#FF0055' : 'rgba(255, 255, 255, 0.1)'),
                                            padding: '0 16px',
                                            transition: 'all 0.3s'
                                        }}
                                    >
                                        {/* Physical Fiber cable */}
                                        <div style={{
                                            width: '100%',
                                            height: '4px',
                                            background: (isEveTapped || isClampLocked)
                                                ? 'linear-gradient(90deg, #00FFB3 0%, #FF0055 50%, #8B5CF6 100%)'
                                                : 'linear-gradient(90deg, #00FFB3 0%, #8B5CF6 50%, #00FFB3 100%)',
                                            boxShadow: (isEveTapped || isClampLocked)
                                                ? '0 0 15px rgba(255,0,85,0.5)'
                                                : '0 0 10px rgba(0, 255, 179, 0.2)',
                                            borderRadius: '2px',
                                            position: 'relative'
                                        }}>
                                            {/* Live Photons traveling */}
                                            {simMode === 'stream' && isStreaming && livePhotons.map((p, idx) => (
                                                <motion.div
                                                    key={p.id}
                                                    initial={{ x: -10, opacity: 0 }}
                                                    animate={{ x: '100%', opacity: [0, 1, 1, 0] }}
                                                    transition={{ duration: 1.6, delay: idx * 0.12, ease: 'linear' }}
                                                    style={{
                                                        position: 'absolute',
                                                        left: 0,
                                                        top: '-6px',
                                                        color: p.status === 'interrupted' ? '#FF0055' : '#00FFB3',
                                                        textShadow: p.status === 'interrupted' ? '0 0 8px #FF0055' : '0 0 8px #00FFB3',
                                                        fontSize: '11px',
                                                        fontFamily: 'monospace',
                                                        fontWeight: 'bold',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: 'center'
                                                    }}
                                                >
                                                    <span>{p.symbol}</span>
                                                    <span style={{ fontSize: '7px', opacity: 0.5 }}>{p.bit}</span>
                                                </motion.div>
                                            ))}
                                        </div>

                                        {/* Cursor hover glow tapped pointer */}
                                        {isEveTapped && !isClampLocked && (
                                            <div style={{
                                                position: 'absolute',
                                                left: fiberHoverX - 12,
                                                top: '13px',
                                                width: '24px',
                                                height: '24px',
                                                borderRadius: '50%',
                                                border: '2px solid #FF0055',
                                                background: 'rgba(255,0,85,0.2)',
                                                boxShadow: '0 0 15px #FF0055',
                                                pointerEvents: 'none',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}>
                                                <Eye size={12} color="#fff" />
                                            </div>
                                        )}

                                        {/* Physical locked clamp visual */}
                                        {isClampLocked && (
                                            <div style={{
                                                position: 'absolute',
                                                left: '50%',
                                                transform: 'translateX(-50%)',
                                                top: '8px',
                                                padding: '4px 10px',
                                                borderRadius: '6px',
                                                border: '1px solid #FF0055',
                                                background: '#1A050B',
                                                color: '#FF0055',
                                                fontSize: '9px',
                                                fontFamily: 'monospace',
                                                fontWeight: 'bold',
                                                boxShadow: '0 0 10px rgba(255,0,85,0.3)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px'
                                            }}>
                                                <Eye size={10} />
                                                TAP CLAMP LOCKED
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Slider controls */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    
                                    {/* 1. Fiber Length Slider (Environmental Noise) */}
                                    <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.04)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.5)' }}>FIBER DISTANCE</span>
                                            <span style={{ fontSize: '12px', fontFamily: 'monospace', color: '#8B5CF6', fontWeight: 'bold' }}>{fiberLength} km</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="50"
                                            value={fiberLength}
                                            onChange={(e) => setFiberLength(parseInt(e.target.value))}
                                            style={{ width: '100%', accentColor: '#8B5CF6' }}
                                        />
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'rgba(255,255,255,0.3)', marginTop: '4px' }}>
                                            <span>0km (No Noise)</span>
                                            <span>50km (Signal Dissipation Limit)</span>
                                        </div>
                                    </div>

                                    {/* 2. Eve Intercept intensity slider */}
                                    <div style={{
                                        padding: '14px',
                                        borderRadius: '10px',
                                        background: 'rgba(0,0,0,0.3)',
                                        border: '1px solid rgba(255,255,255,0.04)',
                                        opacity: (isEveTapped || isClampLocked) ? 1 : 0.4,
                                        transition: 'opacity 0.3s'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.5)' }}>EVE INTERCEPTION INTENSITY</span>
                                            <span style={{ fontSize: '12px', fontFamily: 'monospace', color: '#FF0055', fontWeight: 'bold' }}>{eveInterceptionRate}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            disabled={!(isEveTapped || isClampLocked)}
                                            value={eveInterceptionRate}
                                            onChange={(e) => setEveInterceptionRate(parseInt(e.target.value))}
                                            style={{ width: '100%', accentColor: '#FF0055' }}
                                        />
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'rgba(255,255,255,0.3)', marginTop: '4px' }}>
                                            <span>0% (Subtle Tap)</span>
                                            <span>100% (Aggressive Intercept)</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Clamp lock button */}
                                <button
                                    onClick={() => setIsClampLocked(!isClampLocked)}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '8px',
                                        border: '1px solid ' + (isClampLocked ? '#FF0055' : 'rgba(255,255,255,0.15)'),
                                        background: isClampLocked ? 'rgba(255,0,85,0.15)' : 'transparent',
                                        color: isClampLocked ? '#FF0055' : 'rgba(255,255,255,0.6)',
                                        fontSize: '12px',
                                        fontWeight: 'bold',
                                        fontFamily: 'monospace',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    {isClampLocked ? <EyeOff size={14} /> : <Eye size={14} />}
                                    {isClampLocked ? "RELEASE TAP CLAMP" : "DEPLOY PERMANENT TAP CLAMP"}
                                </button>
                            </div>
                        </SimCard>

                        {/* 3. RECEIVER: BOB */}
                        <SimCard title="Bob" subtitle="Quantum Receiver" icon={isSecure ? <Shield size={24} /> : <AlertTriangle size={24} />} color={isSecure ? "#10B981" : "#FF0055"}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                
                                {/* Live rolling QBER line chart */}
                                <div style={{
                                    padding: '14px',
                                    borderRadius: '12px',
                                    background: 'rgba(0,0,0,0.4)',
                                    border: '1px solid rgba(255,255,255,0.05)'
                                }}>
                                    <span style={{ fontSize: '10px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '8px' }}>
                                        LIVE QUANTUM ERROR RATE (QBER) GRAPH
                                    </span>
                                    
                                    {/* Chart graphic */}
                                    <div style={{ height: '100px', width: '100%' }}>
                                        {renderRollingChart()}
                                    </div>
                                </div>

                                {/* Key comparison state block */}
                                <div style={{
                                    padding: '16px',
                                    borderRadius: '12px',
                                    background: 'rgba(0,0,0,0.4)',
                                    border: `1px solid ${isSecure ? 'rgba(16,185,129,0.25)' : 'rgba(255,0,85,0.25)'}`
                                }}>
                                    <span style={{ fontSize: '10px', fontFamily: 'monospace', color: isSecure ? '#10B981' : '#FF0055', display: 'block', marginBottom: '8px' }}>
                                        SHARED RECONCILED KEY
                                    </span>
                                    <div style={{
                                        fontFamily: 'monospace',
                                        fontSize: '13px',
                                        color: isSecure ? '#10B981' : '#FF0055',
                                        wordBreak: 'break-all',
                                        background: 'rgba(0,0,0,0.3)',
                                        padding: '10px',
                                        borderRadius: '8px'
                                    }}>
                                        {isSecure ? aliceKey : "DISCARDED (BREACH)"}
                                    </div>
                                </div>

                                {/* Live feedback summary text */}
                                <div style={{
                                    padding: '14px',
                                    borderRadius: '10px',
                                    background: 'rgba(0,0,0,0.2)',
                                    borderLeft: `3px solid ${isSecure ? '#10B981' : '#FF0055'}`,
                                    fontSize: '13px',
                                    lineHeight: 1.5,
                                    color: 'rgba(255,255,255,0.7)'
                                }}>
                                    {description}
                                </div>
                            </div>
                        </SimCard>
                    </div>
                </div>
            </section>

            {/* ===== HOW IT WORKS SECTION ===== */}
            <section style={{ padding: '80px 24px', position: 'relative', zIndex: 10 }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{ textAlign: 'center', marginBottom: '60px' }}
                    >
                        <h2 style={{
                            fontSize: 'clamp(28px, 4vw, 44px)',
                            fontWeight: 800,
                            background: 'linear-gradient(135deg, #8B5CF6 0%, #00FFB3 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            margin: 0
                        }}>
                            How Quantum Intrusion Detection Works
                        </h2>
                        <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.5)', marginTop: '12px' }}>
                            The physics of photon measurements prevents silent eavesdropping.
                        </p>
                    </motion.div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                        {[
                            { num: '01', title: 'Photon Attenuation (Distance)', desc: 'As distance increases, signal scattering introduces a steady climb in noise (QBER). When signal-to-noise ratio drops too low, quantum reconciliation becomes impossible.', icon: <Atom size={24} /> },
                            { num: '02', title: 'Basis Perturbation (Tapping)', desc: 'If Eve intercepts the photons, she must measure them in a guessed basis. This measurement collapses the quantum superposition, permanently introducing an extra 25% error (QBER) rate.', icon: <Activity size={24} /> },
                            { num: '03', title: 'Threshold Discard (Security)', desc: 'Bob compares a subset of measurement bases with Alice. If the error rate crosses the critical 11% boundary, they instantly discard the key and halt transmission.', icon: <Shield size={24} /> },
                        ].map((step, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.15 }}
                                style={{
                                    padding: '30px',
                                    borderRadius: '16px',
                                    background: 'rgba(255, 255, 255, 0.02)',
                                    border: '1px solid rgba(255, 255, 255, 0.08)'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                    <span style={{ fontSize: '36px', fontWeight: 900, color: 'rgba(255, 255, 255, 0.05)' }}>{step.num}</span>
                                    <div style={{ color: '#8B5CF6' }}>{step.icon}</div>
                                </div>
                                <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', margin: '0 0 10px 0' }}>{step.title}</h4>
                                <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.5)', margin: 0, lineHeight: 1.6 }}>{step.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== CTA REDIRECT TO SESSIONS ===== */}
            <section style={{ padding: '80px 24px', position: 'relative', zIndex: 10, textAlign: 'center' }}>
                <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <h3 style={{ fontSize: '24px', fontWeight: 700, color: '#fff', marginBottom: '12px' }}>
                        Need to review previous simulation sessions?
                    </h3>
                    <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.5)', marginBottom: '28px' }}>
                        All established sessions and detected intrusion details are archived for audit.
                    </p>
                    <button
                        onClick={() => navigate('/sessions')}
                        style={{
                            padding: '14px 28px',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.15)',
                            borderRadius: '10px',
                            color: '#fff',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        View Session History <ArrowRight size={16} />
                    </button>
                </div>
            </section>

            {/* Local Styles */}
            <style>{`
                @keyframes gradient-shift {
                    0%, 100% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                }
                * { box-sizing: border-box; }
                input[type="number"] {
                    padding: 8px 12px;
                    border-radius: 6px;
                    width: 100%;
                    font-size: 14px;
                    font-family: monospace;
                }
                input[type="range"] {
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
}

function StatusItem({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ color }}>{icon}</div>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>{label}:</span>
            <span style={{ color, fontWeight: 700, fontFamily: 'monospace', fontSize: '14px' }}>{value}</span>
        </div>
    );
}

function SimCard({ title, subtitle, icon, color, children }: {
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    color: string;
    children: React.ReactNode;
}) {
    return (
        <div style={{
            padding: '28px',
            borderRadius: '20px',
            background: 'rgba(5, 5, 12, 0.7)',
            border: `1px solid rgba(255, 255, 255, 0.08)`,
            boxShadow: `0 10px 40px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.05)`,
            backdropFilter: 'blur(10px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
        }}>
            <div>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                    <div style={{
                        padding: '10px',
                        borderRadius: '10px',
                        background: `${color}15`,
                        color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        {icon}
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#fff' }}>{title}</h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '11px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{subtitle}</p>
                    </div>
                </div>
                {children}
            </div>
        </div>
    );
}
