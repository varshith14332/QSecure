import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Key, User, Wifi } from 'lucide-react';
import { auth } from '../services/firebase';

interface StatusBarProps {
    isSecure: boolean;
    qber: number;
    keyLength: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({ isSecure, qber, keyLength }) => {
    const user = auth.currentUser;

    return (
        <motion.div
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="sticky top-16 z-40 backdrop-blur-2xl"
            style={{
                background: 'linear-gradient(135deg, rgba(10, 10, 20, 0.95) 0%, rgba(20, 20, 40, 0.95) 100%)',
                borderBottom: '1px solid rgba(0, 255, 179, 0.2)',
                boxShadow: '0 10px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(0, 255, 179, 0.1)',
            }}
        >
            <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between gap-6">
                    {/* Channel Status - Prominent */}
                    <motion.div
                        className="flex items-center gap-3 px-5 py-3 rounded-xl relative overflow-hidden"
                        style={{
                            background: isSecure
                                ? 'linear-gradient(135deg, rgba(0, 255, 157, 0.15) 0%, rgba(0, 255, 179, 0.15) 100%)'
                                : 'linear-gradient(135deg, rgba(255, 0, 85, 0.15) 0%, rgba(255, 0, 85, 0.15) 100%)',
                            border: isSecure
                                ? '2px solid rgba(0, 255, 157, 0.4)'
                                : '2px solid rgba(255, 0, 85, 0.4)',
                            boxShadow: isSecure
                                ? '0 0 30px rgba(0, 255, 157, 0.3), inset 0 0 20px rgba(0, 255, 157, 0.1)'
                                : '0 0 30px rgba(255, 0, 85, 0.3), inset 0 0 20px rgba(255, 0, 85, 0.1)',
                        }}
                        whileHover={{ scale: 1.02 }}
                    >
                        <motion.div
                            className="relative flex h-3 w-3"
                            animate={{
                                scale: [1, 1.3, 1],
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isSecure ? 'bg-success' : 'bg-danger'
                                } opacity-75`}></span>
                            <span className={`relative inline-flex rounded-full h-3 w-3 ${isSecure ? 'bg-success' : 'bg-danger'
                                }`} style={{
                                    boxShadow: isSecure
                                        ? '0 0 15px rgba(0, 255, 157, 1)'
                                        : '0 0 15px rgba(255, 0, 85, 1)'
                                }}></span>
                        </motion.div>
                        <div className="flex items-center gap-2">
                            <Wifi size={16} className={isSecure ? 'text-success' : 'text-danger'} />
                            <span className="font-mono font-black text-sm tracking-wider">
                                {isSecure ? (
                                    <span className="text-success">CHANNEL SECURE</span>
                                ) : (
                                    <span className="text-danger">SECURITY BREACH</span>
                                )}
                            </span>
                        </div>
                    </motion.div>

                    {/* Metrics with Visual Impact */}
                    <div className="flex items-center gap-3">
                        {/* QBER */}
                        <motion.div
                            className="px-4 py-3 rounded-lg relative overflow-hidden"
                            style={{
                                background: qber > 0.11
                                    ? 'rgba(255, 0, 85, 0.1)'
                                    : 'rgba(0, 255, 179, 0.1)',
                                border: `1px solid ${qber > 0.11 ? 'rgba(255, 0, 85, 0.3)' : 'rgba(0, 255, 179, 0.3)'}`,
                                backdropFilter: 'blur(10px)',
                            }}
                            whileHover={{ scale: 1.05 }}
                        >
                            <div className="flex items-center gap-2">
                                <Activity size={16} className={qber > 0.11 ? 'text-danger' : 'text-primary'} />
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-dim font-mono uppercase">QBER</span>
                                    <span className={`font-mono font-bold text-sm ${qber > 0.11 ? 'text-danger' : 'text-primary'
                                        }`} style={{
                                            textShadow: qber > 0.11
                                                ? '0 0 10px rgba(255, 0, 85, 0.8)'
                                                : '0 0 10px rgba(0, 255, 179, 0.8)'
                                        }}>
                                        {(qber * 100).toFixed(2)}%
                                    </span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Key Length */}
                        <motion.div
                            className="px-4 py-3 rounded-lg relative overflow-hidden"
                            style={{
                                background: 'rgba(123, 97, 255, 0.1)',
                                border: '1px solid rgba(123, 97, 255, 0.3)',
                                backdropFilter: 'blur(10px)',
                            }}
                            whileHover={{ scale: 1.05 }}
                        >
                            <div className="flex items-center gap-2">
                                <Key size={16} className="text-secondary" />
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-dim font-mono uppercase">Key Size</span>
                                    <span className="font-mono font-bold text-sm text-white">
                                        {keyLength}-bit
                                    </span>
                                </div>
                            </div>
                        </motion.div>

                        {/* User */}
                        {user && (
                            <motion.div
                                className="hidden md:flex items-center gap-2 px-4 py-3 rounded-lg"
                                style={{
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    backdropFilter: 'blur(10px)',
                                }}
                                whileHover={{ scale: 1.05 }}
                            >
                                <User size={14} className="text-accent" />
                                <span className="text-xs text-white/80 truncate max-w-[150px]">
                                    {user.email}
                                </span>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
