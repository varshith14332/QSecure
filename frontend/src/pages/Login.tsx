import React, { useState, useEffect } from 'react';
import { loginWithGoogle } from '../services/auth';
import { useNavigate } from 'react-router-dom';
import { Shield, Zap, Lock, Eye, Terminal } from 'lucide-react';
import { motion } from 'framer-motion';

// Mock list of Qubits for visual effect in the left panel
const QUANTUM_SYMBOLS = ['|↑⟩', '|→⟩', '|↗⟩', '|↖⟩', '|0⟩', '|1⟩', '|+⟩', '|-⟩'];

export const Login: React.FC = () => {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const handleLogin = async () => {
        try {
            await loginWithGoogle();
            navigate('/');
        } catch (err: any) {
            console.error(err);
            if (err.code === 'auth/api-key-not-valid. Please pass a valid ApiKey.') {
                setError("Firebase configuration invalid. Please check your .env credentials.");
            } else {
                setError("Login failed: " + err.message);
            }
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            background: 'var(--color-bg)',
            color: '#fff',
            fontFamily: "'Inter', sans-serif",
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Interactive Grid Background */}
            <div className="quantum-grid-background" />

            {/* Glowing Cyber Orbs tracking mouse cursor slightly */}
            <div className="quantum-glow-orb" style={{
                top: '10%',
                left: '10%',
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(0, 255, 179, 0.15) 0%, transparent 70%)',
                transform: `translate(${(mousePos.x - window.innerWidth / 2) * 0.03}px, ${(mousePos.y - window.innerHeight / 2) * 0.03}px)`
            }} />
            <div className="quantum-glow-orb" style={{
                bottom: '15%',
                right: '15%',
                width: '500px',
                height: '500px',
                background: 'radial-gradient(circle, rgba(123, 97, 255, 0.12) 0%, transparent 70%)',
                transform: `translate(${(mousePos.x - window.innerWidth / 2) * -0.02}px, ${(mousePos.y - window.innerHeight / 2) * -0.02}px)`
            }} />

            {/* Left Panel: Animated Quantum Visualizer (Desktop Only) */}
            <div className="login-column-visuals">
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    style={{ position: 'relative', zIndex: 10 }}
                >
                    {/* Header badge */}
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 14px',
                        background: 'rgba(0, 255, 179, 0.08)',
                        border: '1px solid rgba(0, 255, 179, 0.25)',
                        borderRadius: '100px',
                        fontSize: '12px',
                        fontFamily: 'monospace',
                        color: 'var(--color-primary)',
                        marginBottom: '2rem',
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                    }}>
                        <Terminal size={14} />
                        Quantum-Safe Communication Portal
                    </div>

                    <h1 style={{
                        fontSize: '3.5rem',
                        fontWeight: 900,
                        lineHeight: 1.1,
                        background: 'linear-gradient(135deg, #fff 0%, #8B5CF6 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        marginBottom: '1rem',
                        letterSpacing: '-1.5px'
                    }}>
                        QSecure
                    </h1>
                    <p style={{
                        fontSize: '1.25rem',
                        color: 'rgba(255, 255, 255, 0.65)',
                        maxWidth: '520px',
                        marginBottom: '3rem',
                        lineHeight: 1.5
                    }}>
                        Guaranteeing message security against quantum threats using BB84 Quantum Key Distribution and real-time eavesdropping detection.
                    </p>
                </motion.div>

                {/* Animated Quantum Channel visual widget */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    style={{
                        padding: '24px',
                        background: 'rgba(10, 10, 25, 0.6)',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        borderRadius: '16px',
                        backdropFilter: 'blur(10px)',
                        position: 'relative',
                        marginBottom: '3.5rem',
                        zIndex: 10,
                        boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.05), 0 20px 40px rgba(0,0,0,0.5)'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Zap size={16} className="text-primary animate-pulse" />
                            <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                Quantum Channel Simulation (BB84)
                            </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00FFB3', boxShadow: '0 0 8px #00FFB3' }}></span>
                            <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#00FFB3' }}>MONITOR ACTIVE</span>
                        </div>
                    </div>

                    {/* Photon Flow visualization container */}
                    <div style={{
                        height: '70px',
                        background: 'rgba(0,0,0,0.4)',
                        border: '1px solid rgba(255, 255, 255, 0.03)',
                        borderRadius: '10px',
                        position: 'relative',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0 16px'
                    }}>
                        {/* Alice's transmitter node */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginRight: '20px', zIndex: 10 }}>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', fontFamily: 'monospace', color: 'var(--color-primary)' }}>ALICE</span>
                            <span style={{ fontSize: '9px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)' }}>[TX]</span>
                        </div>

                        {/* Fiber channel body */}
                        <div style={{
                            flex: 1,
                            height: '2px',
                            background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))',
                            position: 'relative',
                            opacity: 0.4
                        }} />

                        {/* Animated photons flying across */}
                        {[...Array(6)].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{ x: 0, opacity: 0 }}
                                animate={{
                                    x: [0, 250, 480],
                                    opacity: [0, 1, 1, 0],
                                }}
                                transition={{
                                    duration: 4.5,
                                    repeat: Infinity,
                                    delay: i * 0.9,
                                    ease: "linear"
                                }}
                                style={{
                                    position: 'absolute',
                                    left: '80px',
                                    color: i % 2 === 0 ? 'var(--color-primary)' : 'var(--color-secondary)',
                                    fontFamily: 'monospace',
                                    fontSize: '13px',
                                    fontWeight: 'bold',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    textShadow: i % 2 === 0 ? '0 0 8px var(--color-primary)' : '0 0 8px var(--color-secondary)'
                                }}
                            >
                                <span>{QUANTUM_SYMBOLS[i % QUANTUM_SYMBOLS.length]}</span>
                                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'currentColor', marginTop: '4px' }}></span>
                            </motion.div>
                        ))}

                        {/* Bob's receiver node */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginLeft: '20px', alignItems: 'flex-end', zIndex: 10 }}>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', fontFamily: 'monospace', color: 'var(--color-secondary)' }}>BOB</span>
                            <span style={{ fontSize: '9px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)' }}>[RX]</span>
                        </div>
                    </div>
                </motion.div>

                {/* Key feature list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', zIndex: 10 }}>
                    {[
                        { icon: <Lock size={20} color="var(--color-primary)" />, title: "Quantum Key Exchange", desc: "No copy theorem ensures keys cannot be intercepted without leaving a trace." },
                        { icon: <Eye size={20} color="var(--color-secondary)" />, title: "Eavesdropper Interception Shield", desc: "Real-time QBER detection triggers alert and auto-discards keys upon intrusion." },
                        { icon: <Shield size={20} color="var(--color-accent)" />, title: "Military-Grade AES Encryption", desc: "Encrypt high-priority transmissions using quantum-generated secure seeds." }
                    ].map((feat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.3 + i * 0.1 }}
                            className="login-feature-item"
                        >
                            <div style={{ padding: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
                                {feat.icon}
                            </div>
                            <div>
                                <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>{feat.title}</h4>
                                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', margin: 0, lineHeight: 1.5 }}>{feat.desc}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Right Panel: Glassmorphic Authorization Card */}
            <div className="login-column-form">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    style={{ maxWidth: '420px', width: '100%' }}
                >
                    {/* Visual Mobile Logo (hidden on large displays) */}
                    <div className="mobile-logo-container" style={{ textAlign: 'center', marginBottom: '24px', display: 'none' }}>
                        <div style={{
                            display: 'inline-flex',
                            padding: '12px',
                            background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.15) 0%, rgba(139, 92, 246, 0.08) 100%)',
                            border: '1px solid rgba(0, 255, 179, 0.3)',
                            borderRadius: '16px',
                            marginBottom: '12px'
                        }}>
                            <Shield size={32} color="var(--color-primary)" />
                        </div>
                        <h2 style={{ fontSize: '28px', fontWeight: 900, color: '#fff', margin: 0 }}>QSecure</h2>
                    </div>

                    {/* Authentication panel card */}
                    <div className="panel" style={{
                        padding: '40px',
                        border: '1px solid rgba(0, 255, 179, 0.2)',
                        boxShadow: '0 15px 40px rgba(0, 0, 0, 0.5), 0 0 60px rgba(0, 255, 179, 0.05)',
                        position: 'relative',
                        zIndex: 10
                    }}>
                        {/* Shield Badge */}
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
                            <motion.div 
                                whileHover={{ scale: 1.05 }}
                                style={{
                                    padding: '16px',
                                    borderRadius: '50%',
                                    background: 'rgba(0, 255, 179, 0.06)',
                                    border: '1px solid rgba(0, 255, 179, 0.3)',
                                    boxShadow: '0 0 20px rgba(0, 255, 179, 0.1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <Shield size={36} color="var(--color-primary)" style={{ filter: 'drop-shadow(0 0 6px var(--color-primary))' }} />
                            </motion.div>
                        </div>

                        <h2 style={{
                            fontSize: '22px',
                            fontWeight: 800,
                            color: '#fff',
                            textAlign: 'center',
                            margin: '0 0 6px 0',
                            letterSpacing: '-0.5px'
                        }}>
                            Initialize Secure Session
                        </h2>
                        <p style={{
                            fontSize: '13px',
                            color: 'var(--color-text-dim)',
                            textAlign: 'center',
                            margin: '0 0 32px 0',
                            lineHeight: 1.5
                        }}>
                            Authorize via Google Auth to establish your quantum-safe channel keys.
                        </p>

                        {/* Sign in button */}
                        <motion.button
                            onClick={handleLogin}
                            whileHover={{ scale: 1.02, backgroundColor: '#f3f4f6' }}
                            whileTap={{ scale: 0.98 }}
                            style={{
                                width: '100%',
                                background: '#ffffff',
                                color: '#111827',
                                fontWeight: 700,
                                padding: '14px 24px',
                                borderRadius: '12px',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '12px',
                                fontSize: '15px',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                            }}
                        >
                            <img 
                                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                                style={{ width: '22px', height: '22px' }} 
                                alt="Google Logo" 
                            />
                            Sign in with Google
                        </motion.button>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{
                                    marginTop: '20px',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    background: 'rgba(255, 0, 85, 0.08)',
                                    border: '1px solid rgba(255, 0, 85, 0.25)',
                                    color: 'var(--color-danger)',
                                    fontSize: '12px',
                                    fontFamily: 'monospace',
                                    lineHeight: 1.5,
                                    textAlign: 'center'
                                }}
                            >
                                {error}
                            </motion.div>
                        )}

                        {/* Card Footer */}
                        <div style={{
                            marginTop: '36px',
                            paddingTop: '24px',
                            borderTop: '1px solid rgba(255,255,255,0.06)',
                            textAlign: 'center'
                        }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                color: 'rgba(255,255,255,0.4)',
                                fontSize: '11px',
                                fontFamily: 'monospace'
                            }}>
                                <Lock size={12} color="var(--color-primary)" />
                                SECURED BY BB84 PROTOCOL
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Custom media queries inside style tag */}
            <style>{`
                @media (max-width: 991px) {
                    .mobile-logo-container {
                        display: block !important;
                    }
                    .login-column-form {
                        background: radial-gradient(circle at center, rgba(123, 97, 255, 0.05) 0%, transparent 80%);
                    }
                }
            `}</style>
        </div>
    );
};
