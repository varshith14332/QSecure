import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Shield, Zap } from 'lucide-react';

export const Hero: React.FC = () => {
    return (
        <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
            {/* Multiple Animated Background Layers */}
            <div className="absolute inset-0">
                {/* Gradient Orbs */}
                <div className="absolute top-20 left-10 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-float"></div>
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-[120px] animate-float" style={{ animationDelay: '1s' }}></div>

                {/* Animated Grid */}
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `
              linear-gradient(rgba(0, 255, 179, 0.15) 1px, transparent 1px),
              linear-gradient(90deg, rgba(123, 97, 255, 0.15) 1px, transparent 1px)
            `,
                        backgroundSize: '60px 60px',
                        animation: 'float 25s ease-in-out infinite',
                        transform: 'perspective(500px) rotateX(60deg)'
                    }}></div>
                </div>

                {/* Floating Particles */}
                {[...Array(30)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1 h-1 bg-primary rounded-full"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                        }}
                        animate={{
                            y: [-20, -100],
                            opacity: [0, 1, 0],
                        }}
                        transition={{
                            duration: 3 + Math.random() * 2,
                            repeat: Infinity,
                            delay: Math.random() * 5,
                        }}
                    />
                ))}
            </div>

            {/* Content */}
            <div className="relative z-10 max-w-5xl mx-auto text-center px-4">
                {/* Premium Badge */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, type: "spring" }}
                    className="inline-flex items-center gap-3 px-6 py-3 rounded-full mb-8 relative"
                    style={{
                        background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.1) 0%, rgba(123, 97, 255, 0.1) 100%)',
                        border: '1px solid rgba(0, 255, 179, 0.3)',
                        boxShadow: '0 0 40px rgba(0, 255, 179, 0.3), inset 0 0 20px rgba(0, 255, 179, 0.1)',
                    }}
                >
                    <motion.div
                        animate={{
                            scale: [1, 1.2, 1],
                            opacity: [1, 0.8, 1],
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="relative flex h-3 w-3"
                    >
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-primary shadow-[0_0_10px_rgba(0,255,179,1)]"></span>
                    </motion.div>
                    <span className="text-primary font-mono font-bold text-sm tracking-wider">
                        QUANTUM CORE ACTIVE
                    </span>
                    <Sparkles size={16} className="text-primary" />
                </motion.div>

                {/* Main Heading with Advanced Effects */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="mb-8"
                >
                    <h1 className="text-7xl md:text-8xl font-black mb-4 leading-none relative">
                        <span className="block bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-secondary relative"
                            style={{
                                textShadow: '0 0 80px rgba(0, 255, 179, 0.5)',
                                WebkitTextStroke: '1px rgba(0, 255, 179, 0.1)'
                            }}>
                            QSecure
                        </span>
                        <motion.div
                            className="absolute -inset-2 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 blur-3xl -z-10"
                            animate={{
                                opacity: [0.3, 0.6, 0.3],
                                scale: [1, 1.05, 1],
                            }}
                            transition={{ duration: 3, repeat: Infinity }}
                        />
                    </h1>
                    <p className="text-3xl md:text-4xl font-bold text-white/90 mb-2">
                        Quantum-Safe Security
                    </p>
                    <p className="text-xl text-white/60">for the Post-Quantum Era</p>
                </motion.div>

                {/* Subtitle with Glow */}
                <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="text-lg md:text-xl text-white/70 max-w-3xl mx-auto mb-12 leading-relaxed"
                >
                    Experience real-time quantum key distribution with BB84 protocol.
                    <br />
                    <span className="text-primary font-semibold">Unbreakable encryption meets elegant simplicity.</span>
                </motion.p>

                {/* Premium CTA Button */}
                <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                        document.getElementById('simulator')?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }}
                    className="group relative px-12 py-5 rounded-2xl font-bold text-lg overflow-hidden"
                    style={{
                        background: 'linear-gradient(135deg, rgba(0, 255, 179, 0.2) 0%, rgba(0, 240, 255, 0.2) 100%)',
                        border: '2px solid rgba(0, 255, 179, 0.5)',
                        boxShadow: '0 0 60px rgba(0, 255, 179, 0.4), inset 0 0 30px rgba(0, 255, 179, 0.1)',
                    }}
                >
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-primary/50 to-accent/50"
                        initial={{ x: '-100%' }}
                        whileHover={{ x: '100%' }}
                        transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10 flex items-center gap-3 text-white">
                        <Zap size={24} className="text-primary" />
                        Initialize Quantum Session
                        <Shield size={24} className="text-accent" />
                    </span>
                </motion.button>

                {/* Feature Pills */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.8 }}
                    className="flex flex-wrap items-center justify-center gap-4 mt-16 text-sm"
                >
                    {[
                        { icon: Shield, text: "BB84 Protocol", color: "primary" },
                        { icon: Shield, text: "AES-256-GCM", color: "secondary" },
                        { icon: Shield, text: "Real-time QBER", color: "accent" }
                    ].map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1 + i * 0.1 }}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-full"
                            style={{
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: `1px solid rgba(${item.color === 'primary' ? '0, 255, 179' : item.color === 'secondary' ? '123, 97, 255' : '0, 240, 255'}, 0.3)`,
                                backdropFilter: 'blur(10px)',
                            }}
                        >
                            <item.icon size={14} className={`text-${item.color}`} />
                            <span className="font-mono text-white/80">{item.text}</span>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};
