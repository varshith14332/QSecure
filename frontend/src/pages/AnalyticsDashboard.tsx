import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchAnalytics, fetchQBERTimeline } from '../services/api';
import type { AnalyticsMetrics, QBERPoint } from '../services/api';
import { Shield, AlertTriangle, Activity, Database, TrendingUp, BarChart3 } from 'lucide-react';

const MetricCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    subtext?: string;
    index: number;
}> = ({ title, value, icon, color, subtext, index }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        whileHover={{ y: -4 }}
        className="panel card-glow"
    >
        <div className="flex items-start justify-between mb-4">
            <div
                className="p-3 rounded-lg border"
                style={{
                    backgroundColor: `${color}15`,
                    borderColor: `${color}30`,
                    color: color
                }}
            >
                {icon}
            </div>
        </div>

        <div className="space-y-2">
            <h3 className="text-xs font-mono text-dim uppercase tracking-widest">{title}</h3>
            <div
                className="text-4xl font-bold glow-text"
                style={{ color }}
            >
                {value}
            </div>
            {subtext && (
                <p className="text-xs text-dim pt-2 border-t border-white/5">
                    {subtext}
                </p>
            )}
        </div>
    </motion.div>
);

export default function AnalyticsDashboard() {
    const [metrics, setMetrics] = useState<AnalyticsMetrics | null>(null);
    const [timeline, setTimeline] = useState<QBERPoint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                const [m, t] = await Promise.all([fetchAnalytics(), fetchQBERTimeline()]);
                setMetrics(m);
                setTimeline(t);
            } catch (err) {
                console.error(err);
                setError("Failed to load analytics data.");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    if (loading) return (
        <div className="flex h-[60vh] items-center justify-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    if (error) return (
        <div className="max-w-2xl mx-auto mt-20">
            <div className="panel border-l-4 border-l-danger bg-danger/5 text-center">
                <AlertTriangle size={48} className="text-danger mx-auto mb-4" />
                <p className="text-danger text-lg">{error}</p>
            </div>
        </div>
    );

    if (!metrics) return null;

    return (
        <div className="max-w-7xl mx-auto px-4 space-y-8 pb-20">
            {/* Header */}
            <motion.header
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-8"
            >
                <div className="flex items-center gap-3 mb-2">
                    <BarChart3 className="text-primary" size={32} />
                    <h1 className="text-4xl font-bold gradient-text">
                        Security Intelligence
                    </h1>
                </div>
                <p className="text-dim max-w-2xl">
                    Real-time analysis of Quantum Bit Error Rates and security events across your quantum network.
                </p>
            </motion.header>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                    index={0}
                    title="Total Sessions"
                    value={metrics.totalSessions}
                    icon={<Database size={24} />}
                    color="#FFFFFF"
                />
                <MetricCard
                    index={1}
                    title="Secure Sessions"
                    value={metrics.secureSessions}
                    icon={<Shield size={24} />}
                    color="#00FF9D"
                    subtext={`${((metrics.secureSessions / metrics.totalSessions) * 100 || 0).toFixed(1)}% Success Rate`}
                />
                <MetricCard
                    index={2}
                    title="Threats Blocked"
                    value={metrics.compromisedSessions}
                    icon={<AlertTriangle size={24} />}
                    color="#FF0055"
                    subtext={`${metrics.eveDetected} Eavesdroppers Detected`}
                />
                <MetricCard
                    index={3}
                    title="Avg QBER"
                    value={(metrics.averageQBER * 100).toFixed(2) + "%"}
                    icon={<TrendingUp size={24} />}
                    color="#00F0FF"
                    subtext={metrics.averageQBER > 0.11 ? "⚠️ CRITICAL" : "✓ Nominal"}
                />
            </div>

            {/* QBER Timeline */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="panel overflow-hidden"
            >
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/10">
                    <div>
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <Activity size={20} className="text-secondary" />
                            QBER Timeline Analysis
                        </h3>
                        <p className="text-xs text-dim mt-1">Quantum channel error rate over last 50 sessions</p>
                    </div>
                    <div className="flex gap-4 text-xs font-mono">
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded bg-gradient-to-br from-emerald-400 to-primary"></span>
                            Nominal
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded bg-gradient-to-br from-red-500 to-danger"></span>
                            Alert
                        </div>
                    </div>
                </div>

                {timeline.length > 0 ? (
                    <div className="relative h-80 bg-black/20 rounded-lg p-4">
                        {/* Grid Lines */}
                        <div className="absolute inset-4 flex flex-col justify-between pointer-events-none opacity-10">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="w-full h-px bg-white"></div>
                            ))}
                        </div>

                        {/* Bars */}
                        <div className="relative h-full flex items-end gap-0.5 px-2">
                            {timeline.map((point, i) => {
                                const height = Math.min((point.qber / 0.25) * 100, 100);
                                const isHigh = point.qber > 0.15;

                                return (
                                    <motion.div
                                        key={i}
                                        initial={{ height: 0 }}
                                        animate={{ height: `${Math.max(height, 2)}%` }}
                                        transition={{ duration: 0.5, delay: i * 0.02 }}
                                        className={`flex-1 rounded-t-sm transition-all hover:opacity-100 group relative cursor-pointer ${isHigh
                                                ? 'bg-gradient-to-t from-red-900 to-danger'
                                                : 'bg-gradient-to-t from-emerald-900 to-primary'
                                            }`}
                                        style={{
                                            boxShadow: isHigh
                                                ? '0 0 10px rgba(255, 0, 85, 0.5)'
                                                : '0 0 10px rgba(0, 255, 157, 0.3)'
                                        }}
                                    >
                                        {/* Tooltip */}
                                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block z-50">
                                            <div className="bg-black/90 border border-gray-700 rounded-lg p-3 whitespace-nowrap shadow-xl">
                                                <div className="text-xs text-dim mb-1">
                                                    {new Date(point.time).toLocaleString()}
                                                </div>
                                                <div className={`font-mono font-bold ${isHigh ? 'text-danger' : 'text-primary'}`}>
                                                    QBER: {(point.qber * 100).toFixed(3)}%
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="h-80 flex items-center justify-center text-dim italic">
                        No timeline data available. Run simulations to populate analytics.
                    </div>
                )}
            </motion.div>
        </div>
    );
}
