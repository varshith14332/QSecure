import React, { useState } from 'react';
import { Shield, ShieldAlert, Activity, Cpu } from 'lucide-react';
import { analyzeSecurity } from '../services/api';

interface SecurityStatusProps {
    isSecure: boolean;
    qber: number;
    description: string;
}

export const SecurityStatus: React.FC<SecurityStatusProps> = ({ isSecure, qber, description }) => {
    const [report, setReport] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleAnalyze = async () => {
        setLoading(true);
        try {
            // In a real app, evePresent would be hidden/unknown, but here we pass true state for demo
            const res = await analyzeSecurity(qber, isSecure, !isSecure);
            setReport(res.report);
        } catch (error) {
            console.error(error);
            setReport("Analysis Failed. AI Service unavailable.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`panel flex flex-col items-center justify-center text-center transition-all duration-500 ${isSecure ? 'border-primary' : 'border-danger'}`}
            style={{ borderColor: isSecure ? 'var(--color-primary)' : 'var(--color-danger)' }}>

            <div className="mb-4">
                {isSecure ? (
                    <Shield size={64} color="var(--color-primary)" className="drop-shadow-[0_0_15px_rgba(0,255,157,0.5)]" />
                ) : (
                    <ShieldAlert size={64} color="var(--color-danger)" className="drop-shadow-[0_0_15px_rgba(255,0,85,0.5)]" />
                )}
            </div>

            <h2 className="text-2xl font-bold mb-2 glow-text" style={{ color: isSecure ? 'var(--color-primary)' : 'var(--color-danger)' }}>
                {isSecure ? 'SECURE CHANNEL' : 'SECURITY BREACH'}
            </h2>

            <p className="text-gray-400 mb-6">{description}</p>

            <div className="w-full bg-black/30 rounded p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Activity size={20} className="text-secondary" color="var(--color-secondary)" />
                    <span className="text-sm uppercase tracking-widest text-gray-500">QBER Metrics</span>
                </div>
                <div className="text-2xl font-mono">
                    {(qber * 100).toFixed(2)}%
                </div>
            </div>

            <div className="w-full bg-gray-800 h-2 mt-2 rounded overflow-hidden mb-6">
                <div
                    className="h-full transition-all duration-500"
                    style={{
                        width: `${Math.min(qber * 100 * 4, 100)}%`, // Scale for visibility
                        backgroundColor: qber > 0.05 ? 'var(--color-danger)' : 'var(--color-primary)'
                    }}
                />
            </div>

            <button
                onClick={handleAnalyze}
                disabled={loading}
                className="btn w-full flex items-center justify-center gap-2 border-dashed py-3 hover:bg-white/5"
            >
                <Cpu size={18} />
                {loading ? 'Analyzing...' : 'Generate Security Report (AI)'}
            </button>

            {report && (
                <div className="mt-4 p-4 bg-black/50 rounded border border-gray-700 text-left w-full text-sm animate-fade-in">
                    <h4 className="font-bold mb-2 flex items-center gap-2 text-primary" style={{ color: 'var(--color-primary)' }}>
                        <Cpu size={14} /> Analysis Result:
                    </h4>
                    <p className="leading-relaxed text-gray-300">{report}</p>
                </div>
            )}
        </div>
    );
};
