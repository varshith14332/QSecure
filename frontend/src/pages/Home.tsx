import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Send, Radio, Lock, Zap, AlertTriangle, ChevronDown, Eye, EyeOff,
    ArrowRight, Sparkles, Shield, Activity, Atom
} from 'lucide-react';

export default function Home() {
    const navigate = useNavigate();
    const [keyLength, setKeyLength] = useState(100);
    const [evePresent, setEvePresent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [qber, setQber] = useState(0);
    const [isSecure, setIsSecure] = useState(true);
    const [description, setDescription] = useState("System Idle. Ready to simulate.");
    const [aliceKey, setAliceKey] = useState<string | undefined>(undefined);
    const [configOpen, setConfigOpen] = useState(true);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouse = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
        window.addEventListener('mousemove', handleMouse);
        return () => window.removeEventListener('mousemove', handleMouse);
    }, []);

    const handleSimulation = () => {
        setLoading(true);
        setTimeout(() => {
            const simQber = evePresent ? 0.15 + Math.random() * 0.05 : 0.02 + Math.random() * 0.03;
            const simKey = Array(keyLength).fill(0).map(() => Math.random() > 0.5 ? '1' : '0').join('').slice(0, 64) + '...';
            setQber(simQber);
            setIsSecure(simQber <= 0.11);
            setDescription(simQber <= 0.11
                ? "✓ Quantum channel verified secure. Key exchange successful."
                : "⚠ Security breach detected! QBER exceeds threshold."
            );
            setAliceKey(simKey);
            setLoading(false);
        }, 2500);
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
            {/* Animated Background */}
            <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                {/* Grid */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `
                        linear-gradient(rgba(0, 255, 179, 0.03) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(0, 255, 179, 0.03) 1px, transparent 1px)
                    `,
                    backgroundSize: '80px 80px',
                    transform: 'perspective(500px) rotateX(60deg)',
                    transformOrigin: 'center top',
                }} />

                {/* Glowing Orbs */}
                <motion.div
                    animate={{ x: [0, 100, 0], y: [0, -50, 0], scale: [1, 1.3, 1] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    style={{
                        position: 'absolute',
                        top: '20%',
                        left: '20%',
                        width: '500px',
                        height: '500px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(0, 255, 179, 0.15) 0%, transparent 60%)',
                        filter: 'blur(60px)',
                    }}
                />
                <motion.div
                    animate={{ x: [0, -80, 0], y: [0, 60, 0], scale: [1, 1.2, 1] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 3 }}
                    style={{
                        position: 'absolute',
                        top: '40%',
                        right: '10%',
                        width: '400px',
                        height: '400px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 60%)',
                        filter: 'blur(60px)',
                    }}
                />

                {/* Floating Particles */}
                {[...Array(30)].map((_, i) => (
                    <motion.div
                        key={i}
                        animate={{
                            y: [0, -200, 0],
                            x: [0, Math.random() * 100 - 50, 0],
                            opacity: [0, 0.8, 0],
                        }}
                        transition={{
                            duration: Math.random() * 10 + 8,
                            repeat: Infinity,
                            delay: Math.random() * 8,
                        }}
                        style={{
                            position: 'absolute',
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            width: Math.random() * 4 + 2,
                            height: Math.random() * 4 + 2,
                            borderRadius: '50%',
                            background: i % 2 === 0 ? '#00FFB3' : '#8B5CF6',
                            boxShadow: i % 2 === 0 ? '0 0 15px #00FFB3' : '0 0 15px #8B5CF6',
                        }}
                    />
                ))}
            </div>

            {/* Mouse Glow */}
            <div style={{
                position: 'fixed',
                left: mousePos.x - 200,
                top: mousePos.y - 200,
                width: 400,
                height: 400,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(0, 255, 179, 0.08) 0%, transparent 70%)',
                pointerEvents: 'none',
                zIndex: 1,
            }} />

            {/* ===== HERO ===== */}
            <section style={{
                position: 'relative',
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 24px',
                zIndex: 10,
            }}>
                <div style={{ maxWidth: '1000px', textAlign: 'center' }}>
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '10px 20px',
                            borderRadius: '50px',
                            background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
                            border: '1px solid rgba(0, 255, 179, 0.4)',
                            boxShadow: '0 0 30px rgba(0, 255, 179, 0.3)',
                            marginBottom: '32px',
                        }}
                    >
                        <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                            <Sparkles size={18} color="#00FFB3" />
                        </motion.div>
                        <span style={{ fontSize: '14px', fontFamily: 'monospace', color: '#00FFB3', letterSpacing: '2px' }}>
                            QUANTUM CORE ACTIVE
                        </span>
                        <motion.div
                            animate={{ opacity: [1, 0.3, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            style={{ width: 8, height: 8, borderRadius: '50%', background: '#00FFB3', boxShadow: '0 0 10px #00FFB3' }}
                        />
                    </motion.div>

                    {/* Title */}
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.2 }}
                        style={{
                            fontSize: 'clamp(64px, 12vw, 140px)',
                            fontWeight: 900,
                            margin: 0,
                            background: 'linear-gradient(135deg, #00FFB3 0%, #8B5CF6 50%, #00FFB3 100%)',
                            backgroundSize: '200% 200%',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            animation: 'gradient-shift 4s ease infinite',
                            textShadow: '0 0 100px rgba(0, 255, 179, 0.5)',
                            letterSpacing: '-2px',
                        }}
                    >
                        QSecure
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.4 }}
                        style={{
                            fontSize: 'clamp(24px, 4vw, 40px)',
                            fontWeight: 300,
                            color: 'rgba(255, 255, 255, 0.85)',
                            margin: '16px 0 8px 0',
                        }}
                    >
                        Quantum-Safe Security
                    </motion.p>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.5 }}
                        style={{
                            fontSize: '20px',
                            color: 'rgba(255, 255, 255, 0.5)',
                            marginBottom: '24px',
                        }}
                    >
                        for the Post-Quantum Era
                    </motion.p>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        style={{
                            fontSize: '14px',
                            fontFamily: 'monospace',
                            color: 'rgba(255, 255, 255, 0.4)',
                            maxWidth: '600px',
                            margin: '0 auto 40px auto',
                            lineHeight: 1.8,
                        }}
                    >
                        Experience real-time BB84 quantum key distribution simulation.
                        <br />Unbreakable encryption meets elegant simplicity.
                    </motion.p>

                    {/* CTA Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9 }}
                        style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}
                    >
                        <motion.button
                            onClick={() => document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth' })}
                            whileHover={{ scale: 1.05, boxShadow: '0 0 60px rgba(0, 255, 179, 0.6)' }}
                            whileTap={{ scale: 0.98 }}
                            style={{
                                padding: '18px 36px',
                                fontSize: '18px',
                                fontWeight: 700,
                                color: '#00FFB3',
                                background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.2) 0%, rgba(0, 255, 179, 0.1) 100%)',
                                border: '2px solid rgba(0, 255, 179, 0.6)',
                                borderRadius: '16px',
                                cursor: 'pointer',
                                boxShadow: '0 0 40px rgba(0, 255, 179, 0.4), inset 0 0 20px rgba(0, 255, 179, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                            }}
                        >
                            <Zap size={22} />
                            Start Simulation
                        </motion.button>

                        <motion.button
                            onClick={() => navigate('/analytics')}
                            whileHover={{ scale: 1.05, borderColor: 'rgba(139, 92, 246, 0.6)' }}
                            whileTap={{ scale: 0.98 }}
                            style={{
                                padding: '18px 36px',
                                fontSize: '18px',
                                fontWeight: 600,
                                color: 'rgba(255, 255, 255, 0.7)',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                borderRadius: '16px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                            }}
                        >
                            <Activity size={20} />
                            View Analytics
                        </motion.button>
                    </motion.div>

                    {/* Scroll Indicator */}
                    <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{ position: 'absolute', bottom: '40px', left: '50%', transform: 'translateX(-50%)' }}
                    >
                        <ChevronDown size={36} color="rgba(255,255,255,0.3)" />
                    </motion.div>
                </div>
            </section>

            {/* ===== STATUS BAR ===== */}
            <section style={{
                position: 'sticky',
                top: 0,
                zIndex: 50,
                background: 'linear-gradient(180deg, rgba(10, 10, 15, 0.98) 0%, rgba(10, 10, 15, 0.95) 100%)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(0, 255, 179, 0.15)',
                boxShadow: '0 10px 60px rgba(0, 0, 0, 0.5)',
            }}>
                <div style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    padding: '20px 24px',
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '40px',
                }}>
                    <StatusItem icon={<Shield size={20} />} label="Channel" value={isSecure ? "SECURE" : "BREACH"} color={isSecure ? '#00FFB3' : '#EF4444'} />
                    <StatusItem icon={<Activity size={20} />} label="QBER" value={`${(qber * 100).toFixed(2)}%`} color={qber > 0.11 ? '#EF4444' : '#00FFB3'} />
                    <StatusItem icon={<Lock size={20} />} label="Key Size" value={`${keyLength} Qubits`} color="#8B5CF6" />
                    <StatusItem icon={<AlertTriangle size={20} />} label="Threshold" value="11.00%" color="rgba(255,255,255,0.6)" />
                </div>
            </section>

            {/* ===== SIMULATOR ===== */}
            <section id="simulator" style={{ padding: '120px 24px', position: 'relative', zIndex: 10 }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                    {/* Section Title */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{ textAlign: 'center', marginBottom: '80px' }}
                    >
                        <h2 style={{
                            fontSize: 'clamp(36px, 5vw, 56px)',
                            fontWeight: 800,
                            background: 'linear-gradient(135deg, #00FFB3 0%, #8B5CF6 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            margin: 0,
                        }}>
                            Live Quantum Simulation
                        </h2>
                        <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.5)', marginTop: '16px' }}>
                            Experience the BB84 quantum key distribution protocol in action
                        </p>
                    </motion.div>

                    {/* Three Cards Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                        gap: '32px',
                        position: 'relative',
                    }}>
                        {/* ALICE */}
                        <SimCard title="Alice" subtitle="Quantum Sender" icon={<Send size={28} />} color="#00FFB3" delay={0}>
                            <motion.button
                                onClick={() => setConfigOpen(!configOpen)}
                                whileHover={{ background: 'rgba(0, 255, 179, 0.15)' }}
                                style={{
                                    width: '100%',
                                    padding: '16px',
                                    borderRadius: '12px',
                                    background: 'rgba(0, 255, 179, 0.08)',
                                    border: 'none',
                                    color: 'rgba(255,255,255,0.8)',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    fontSize: '14px',
                                    fontFamily: 'monospace',
                                }}
                            >
                                Configuration
                                <motion.div animate={{ rotate: configOpen ? 180 : 0 }}>
                                    <ChevronDown size={20} color="#00FFB3" />
                                </motion.div>
                            </motion.button>

                            <AnimatePresence>
                                {configOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        style={{ overflow: 'hidden', marginTop: '16px' }}
                                    >
                                        <div style={{ padding: '20px', borderRadius: '12px', background: 'rgba(0,0,0,0.4)' }}>
                                            <label style={{ display: 'block' }}>
                                                <span style={{ fontSize: '12px', color: '#00FFB3', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                                    Qubit Count
                                                </span>
                                                <input
                                                    type="number"
                                                    value={keyLength}
                                                    onChange={(e) => setKeyLength(Math.max(10, Math.min(1000, parseInt(e.target.value) || 0)))}
                                                    style={{
                                                        width: '100%',
                                                        marginTop: '8px',
                                                        padding: '14px',
                                                        borderRadius: '8px',
                                                        background: 'rgba(0,0,0,0.5)',
                                                        border: '1px solid rgba(0, 255, 179, 0.3)',
                                                        color: '#fff',
                                                        fontSize: '16px',
                                                        fontFamily: 'monospace',
                                                    }}
                                                />
                                                <div style={{ marginTop: '12px', height: '4px', borderRadius: '2px', background: 'rgba(0,0,0,0.5)', overflow: 'hidden' }}>
                                                    <motion.div
                                                        animate={{ width: `${(keyLength / 1000) * 100}%` }}
                                                        style={{ height: '100%', background: 'linear-gradient(90deg, #00FFB3, #8B5CF6)', borderRadius: '2px' }}
                                                    />
                                                </div>
                                            </label>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Transmit Button */}
                            <motion.button
                                onClick={handleSimulation}
                                disabled={loading}
                                whileHover={{ scale: loading ? 1 : 1.02, boxShadow: '0 0 60px rgba(0, 255, 179, 0.5)' }}
                                whileTap={{ scale: loading ? 1 : 0.98 }}
                                style={{
                                    width: '100%',
                                    marginTop: '20px',
                                    padding: '20px',
                                    borderRadius: '14px',
                                    background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.25) 0%, rgba(0, 255, 179, 0.15) 100%)',
                                    border: '2px solid rgba(0, 255, 179, 0.6)',
                                    color: '#00FFB3',
                                    fontSize: '18px',
                                    fontWeight: 700,
                                    cursor: loading ? 'wait' : 'pointer',
                                    boxShadow: '0 0 40px rgba(0, 255, 179, 0.3)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '12px',
                                    opacity: loading ? 0.7 : 1,
                                    position: 'relative',
                                    overflow: 'hidden',
                                }}
                            >
                                {loading && (
                                    <motion.div
                                        animate={{ x: ['-100%', '200%'] }}
                                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                                        style={{
                                            position: 'absolute',
                                            inset: 0,
                                            background: 'linear-gradient(90deg, transparent, rgba(0,255,179,0.3), transparent)',
                                        }}
                                    />
                                )}
                                <motion.div animate={{ rotate: loading ? 360 : 0 }} transition={{ duration: 1, repeat: loading ? Infinity : 0, ease: 'linear' }}>
                                    <Zap size={24} />
                                </motion.div>
                                <span style={{ position: 'relative' }}>{loading ? 'Transmitting...' : 'Initialize Protocol'}</span>
                            </motion.button>

                            {/* Generated Key */}
                            <AnimatePresence>
                                {aliceKey && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        style={{
                                            marginTop: '20px',
                                            padding: '20px',
                                            borderRadius: '12px',
                                            background: 'rgba(0,0,0,0.4)',
                                            border: '1px solid rgba(0, 255, 179, 0.3)',
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                            <Lock size={16} color="#00FFB3" />
                                            <span style={{ fontSize: '12px', color: '#00FFB3', fontFamily: 'monospace', textTransform: 'uppercase' }}>Generated Key</span>
                                        </div>
                                        <div style={{
                                            padding: '12px',
                                            borderRadius: '8px',
                                            background: 'rgba(0,0,0,0.5)',
                                            fontFamily: 'monospace',
                                            fontSize: '12px',
                                            color: 'rgba(0, 255, 179, 0.8)',
                                            wordBreak: 'break-all',
                                            lineHeight: 1.6,
                                        }}>
                                            {aliceKey}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </SimCard>

                        {/* CHANNEL */}
                        <SimCard title="Quantum Channel" subtitle="Photon Transmission" icon={<Radio size={28} />} color="#8B5CF6" delay={0.15}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px 0', gap: '30px' }}>
                                {/* Transmission Animation */}
                                <div style={{ position: 'relative', width: '140px', height: '140px' }}>
                                    {loading && [...Array(3)].map((_, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ scale: 0, opacity: 1 }}
                                            animate={{ scale: [0, 2.5], opacity: [1, 0] }}
                                            transition={{ duration: 2, repeat: Infinity, delay: i * 0.6 }}
                                            style={{
                                                position: 'absolute',
                                                inset: 0,
                                                borderRadius: '50%',
                                                border: '2px solid #8B5CF6',
                                            }}
                                        />
                                    ))}
                                    <motion.div
                                        animate={{
                                            boxShadow: loading
                                                ? ['0 0 60px rgba(139, 92, 246, 0.6)', '0 0 120px rgba(139, 92, 246, 1)', '0 0 60px rgba(139, 92, 246, 0.6)']
                                                : '0 0 60px rgba(139, 92, 246, 0.6)',
                                        }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                        style={{
                                            position: 'absolute',
                                            inset: 0,
                                            borderRadius: '50%',
                                            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.3) 0%, transparent 70%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Atom size={56} color="#8B5CF6" />
                                    </motion.div>
                                </div>

                                {/* Photon Flow */}
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {[...Array(5)].map((_, i) => (
                                        <motion.div
                                            key={i}
                                            animate={{
                                                scale: loading ? [1, 1.5, 1] : 1,
                                                opacity: loading ? [0.3, 1, 0.3] : 0.3,
                                            }}
                                            transition={{ duration: 0.8, repeat: loading ? Infinity : 0, delay: i * 0.15 }}
                                        >
                                            <ArrowRight size={20} color="rgba(139, 92, 246, 0.7)" />
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Eve Toggle */}
                                <motion.button
                                    onClick={() => setEvePresent(!evePresent)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    style={{
                                        padding: '14px 28px',
                                        borderRadius: '12px',
                                        background: evePresent
                                            ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.25) 0%, rgba(239, 68, 68, 0.15) 100%)'
                                            : 'rgba(255, 255, 255, 0.05)',
                                        border: evePresent ? '2px solid rgba(239, 68, 68, 0.6)' : '1px solid rgba(255, 255, 255, 0.2)',
                                        boxShadow: evePresent ? '0 0 40px rgba(239, 68, 68, 0.4)' : 'none',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        color: evePresent ? '#EF4444' : 'rgba(255,255,255,0.5)',
                                        fontWeight: 600,
                                        fontSize: '16px',
                                    }}
                                >
                                    {evePresent ? <Eye size={22} /> : <EyeOff size={22} />}
                                    {evePresent ? 'EVE ACTIVE' : 'No Eavesdropper'}
                                </motion.button>

                                {loading && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(139, 92, 246, 0.8)', fontSize: '14px', fontFamily: 'monospace' }}>
                                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
                                            <Activity size={18} />
                                        </motion.div>
                                        Transmitting photons...
                                    </div>
                                )}
                            </div>
                        </SimCard>

                        {/* BOB */}
                        <SimCard
                            title="Bob"
                            subtitle="Quantum Receiver"
                            icon={isSecure ? <Shield size={28} /> : <AlertTriangle size={28} />}
                            color={isSecure ? '#10B981' : '#EF4444'}
                            delay={0.3}
                            pulse={!isSecure}
                        >
                            {/* Status Display */}
                            <div style={{
                                padding: '24px',
                                borderRadius: '14px',
                                background: isSecure
                                    ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.08) 100%)'
                                    : 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0.08) 100%)',
                                border: `2px solid ${isSecure ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                            }}>
                                <div style={{ fontSize: '12px', fontFamily: 'monospace', color: isSecure ? 'rgba(16, 185, 129, 0.8)' : 'rgba(239, 68, 68, 0.8)', marginBottom: '8px' }}>
                                    CHANNEL STATUS
                                </div>
                                <motion.div
                                    animate={{
                                        textShadow: [
                                            `0 0 20px ${isSecure ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)'}`,
                                            `0 0 40px ${isSecure ? 'rgba(16, 185, 129, 0.8)' : 'rgba(239, 68, 68, 0.8)'}`,
                                            `0 0 20px ${isSecure ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)'}`,
                                        ],
                                    }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    style={{ fontSize: '32px', fontWeight: 900, color: isSecure ? '#10B981' : '#EF4444' }}
                                >
                                    {isSecure ? '🔐 SECURE' : '⚠️ BREACH'}
                                </motion.div>
                            </div>

                            {/* Shared Key */}
                            <AnimatePresence>
                                {aliceKey && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        style={{
                                            marginTop: '20px',
                                            padding: '20px',
                                            borderRadius: '12px',
                                            background: 'rgba(0,0,0,0.4)',
                                            border: `2px solid ${isSecure ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                            <Lock size={16} color={isSecure ? '#10B981' : '#EF4444'} />
                                            <span style={{ fontSize: '12px', color: isSecure ? '#10B981' : '#EF4444', fontFamily: 'monospace', textTransform: 'uppercase' }}>Shared Key</span>
                                        </div>
                                        <div style={{
                                            padding: '12px',
                                            borderRadius: '8px',
                                            background: 'rgba(0,0,0,0.5)',
                                            fontFamily: 'monospace',
                                            fontSize: '12px',
                                            color: isSecure ? 'rgba(16, 185, 129, 0.8)' : 'rgba(239, 68, 68, 0.8)',
                                            wordBreak: 'break-all',
                                            lineHeight: 1.6,
                                        }}>
                                            {aliceKey}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Metrics */}
                            {aliceKey && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '20px' }}>
                                    <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(0,0,0,0.4)' }}>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>Match Rate</div>
                                        <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{isSecure ? '99.8%' : '87.3%'}</div>
                                    </div>
                                    <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(0,0,0,0.4)' }}>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>Sift Rate</div>
                                        <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{isSecure ? '52.1%' : '48.9%'}</div>
                                    </div>
                                </div>
                            )}

                            {/* Description */}
                            <div style={{
                                marginTop: '20px',
                                padding: '16px',
                                borderRadius: '12px',
                                background: 'rgba(0,0,0,0.3)',
                                border: `1px solid ${isSecure ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                            }}>
                                <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>{description}</p>
                            </div>
                        </SimCard>
                    </div>
                </div>
            </section>

            {/* ===== HOW IT WORKS ===== */}
            <section style={{ padding: '120px 24px', position: 'relative', zIndex: 10 }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{ textAlign: 'center', marginBottom: '80px' }}
                    >
                        <h2 style={{
                            fontSize: 'clamp(36px, 5vw, 56px)',
                            fontWeight: 800,
                            background: 'linear-gradient(135deg, #8B5CF6 0%, #00FFB3 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            margin: 0,
                        }}>
                            How It Works
                        </h2>
                        <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.5)', marginTop: '16px' }}>
                            The BB84 protocol uses quantum mechanics to detect eavesdropping
                        </p>
                    </motion.div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                        {[
                            { num: '01', title: 'Photon Transmission', desc: 'Alice sends polarized photons to Bob through the quantum channel', icon: <Send size={28} /> },
                            { num: '02', title: 'Basis Reconciliation', desc: 'Alice and Bob compare measurement bases and discard mismatched results', icon: <Activity size={28} /> },
                            { num: '03', title: 'Error Detection', desc: 'QBER analysis reveals eavesdropping attempts above 11% threshold', icon: <Shield size={28} /> },
                        ].map((step, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.15 }}
                                whileHover={{ scale: 1.03, borderColor: 'rgba(139, 92, 246, 0.5)' }}
                                style={{
                                    padding: '40px',
                                    borderRadius: '20px',
                                    background: 'rgba(255, 255, 255, 0.03)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    cursor: 'default',
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                                    <span style={{ fontSize: '48px', fontWeight: 900, color: 'rgba(255, 255, 255, 0.08)' }}>{step.num}</span>
                                    <div style={{ color: 'rgba(139, 92, 246, 0.7)' }}>{step.icon}</div>
                                </div>
                                <h4 style={{ fontSize: '22px', fontWeight: 700, color: '#fff', margin: '0 0 12px 0' }}>{step.title}</h4>
                                <p style={{ fontSize: '15px', color: 'rgba(255, 255, 255, 0.6)', margin: 0, lineHeight: 1.6 }}>{step.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== CTA ===== */}
            <section style={{ padding: '120px 24px', position: 'relative', zIndex: 10 }}>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{ maxWidth: '700px', margin: '0 auto', textAlign: 'center' }}
                >
                    <h2 style={{ fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: 700, color: '#fff', margin: '0 0 16px 0' }}>
                        Ready to test quantum-safe security?
                    </h2>
                    <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.5)', marginBottom: '40px' }}>
                        Launch a live session and visualize eavesdropper detection in real-time
                    </p>
                    <motion.button
                        onClick={() => navigate('/simulator')}
                        whileHover={{ scale: 1.05, boxShadow: '0 0 80px rgba(0, 255, 179, 0.6)' }}
                        whileTap={{ scale: 0.98 }}
                        style={{
                            padding: '22px 48px',
                            fontSize: '20px',
                            fontWeight: 700,
                            color: '#000',
                            background: 'linear-gradient(135deg, #00FFB3 0%, #8B5CF6 100%)',
                            border: 'none',
                            borderRadius: '16px',
                            cursor: 'pointer',
                            boxShadow: '0 0 60px rgba(0, 255, 179, 0.4)',
                        }}
                    >
                        Launch Full Simulator
                    </motion.button>
                </motion.div>
            </section>

            {/* CSS */}
            <style>{`
                @keyframes gradient-shift {
                    0%, 100% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                }
                * { box-sizing: border-box; }
                input:focus { outline: none; border-color: #00FFB3 !important; }
            `}</style>
        </div>
    );
}

// ===== COMPONENTS =====

function StatusItem({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color }}>{icon}</div>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>{label}:</span>
            <span style={{ color, fontWeight: 700, fontFamily: 'monospace', fontSize: '15px' }}>{value}</span>
        </div>
    );
}

function SimCard({ title, subtitle, icon, color, delay = 0, pulse = false, children }: {
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    color: string;
    delay?: number;
    pulse?: boolean;
    children: React.ReactNode;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay }}
        >
            <motion.div
                animate={pulse ? {
                    boxShadow: [`0 0 60px ${color}40`, `0 0 100px ${color}60`, `0 0 60px ${color}40`],
                } : {}}
                transition={{ duration: 2, repeat: pulse ? Infinity : 0 }}
                style={{
                    padding: '32px',
                    borderRadius: '24px',
                    background: 'rgba(0, 0, 0, 0.6)',
                    border: `1px solid ${color}40`,
                    backdropFilter: 'blur(20px)',
                    boxShadow: `0 0 60px ${color}30`,
                    height: '100%',
                }}
            >
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                    <div style={{
                        padding: '14px',
                        borderRadius: '14px',
                        background: `${color}20`,
                        color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        {icon}
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#fff' }}>{title}</h3>
                        <p style={{ margin: '4px 0 0 0', fontSize: '13px', fontFamily: 'monospace', color: `${color}99`, textTransform: 'uppercase', letterSpacing: '1px' }}>{subtitle}</p>
                    </div>
                </div>

                {children}
            </motion.div>
        </motion.div>
    );
}
