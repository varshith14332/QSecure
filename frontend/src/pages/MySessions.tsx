import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchMySessions } from "../services/api";
import { Clock, CheckCircle, AlertTriangle, Database } from "lucide-react";

function formatSessionDate(rawTimestamp: unknown): string {
    if (!rawTimestamp) return "N/A";

    if (typeof rawTimestamp === "string") {
        const parsed = new Date(rawTimestamp);
        return Number.isNaN(parsed.getTime()) ? "N/A" : parsed.toLocaleString();
    }

    if (typeof rawTimestamp === "number") {
        const ms = rawTimestamp > 1e11 ? rawTimestamp : rawTimestamp * 1000;
        const parsed = new Date(ms);
        return Number.isNaN(parsed.getTime()) ? "N/A" : parsed.toLocaleString();
    }

    if (typeof rawTimestamp === "object") {
        const tsObj = rawTimestamp as { _seconds?: number; seconds?: number };
        const seconds = tsObj._seconds ?? tsObj.seconds;
        if (typeof seconds === "number") {
            return new Date(seconds * 1000).toLocaleString();
        }
    }

    return "N/A";
}

interface SessionRecord {
    id: string;
    qber: number;
    isSecure: boolean;
    evePresent: boolean;
    createdAt?: unknown;
    timestamp?: unknown;
}

export default function MySessions() {
    const [sessions, setSessions] = useState<SessionRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchMySessions()
            .then(data => {
                setSessions(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setError("Failed to load sessions");
                setLoading(false);
            });
    }, []);

    if (loading) return (
        <div className="flex h-[60vh] items-center justify-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    if (error) return (
        <div className="max-w-2xl mx-auto mt-20">
            <div className="panel border-l-4 border-l-danger bg-danger/5 text-center">
                <p className="text-danger text-lg">{error}</p>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 space-y-8 pb-20">
            {/* Header */}
            <motion.header
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-8 flex justify-between items-end"
            >
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <Database className="text-primary" size={32} />
                        <h1 className="text-4xl font-bold gradient-text">Session Archive</h1>
                    </div>
                    <p className="text-dim">Complete history of quantum key distribution events</p>
                </div>
                <div className="px-4 py-2 rounded-full bg-surface border border-white/10 text-xs font-mono">
                    <span className="text-dim">TOTAL:</span>{" "}
                    <span className="text-white font-bold">{sessions.length}</span>
                </div>
            </motion.header>

            {/* Sessions Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="panel p-0 overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10 bg-black/30">
                                <th className="px-4 py-3 text-left text-xs font-mono text-dim uppercase tracking-wider">
                                    Timestamp
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-mono text-dim uppercase tracking-wider">
                                    QBER
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-mono text-dim uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-mono text-dim uppercase tracking-wider">
                                    Eve Detection
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-mono text-dim uppercase tracking-wider">
                                    Session ID
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {sessions.map((session, i) => (
                                <motion.tr
                                    key={session.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group"
                                >
                                    <td className="px-4 py-3 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Clock size={14} className="text-dim group-hover:text-primary transition-colors" />
                                            <span className="text-gray-300">
                                                {formatSessionDate(session.createdAt ?? session.timestamp)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`font-mono font-bold ${session.qber > 0.1 ? 'text-danger' : 'text-primary'
                                            }`}>
                                            {(session.qber * 100).toFixed(2)}%
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        {session.isSecure ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-success/10 text-success border border-success/20 shadow-[0_0_10px_rgba(0,255,157,0.2)]">
                                                <CheckCircle size={12} /> SECURE
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-danger/10 text-danger border border-danger/20 shadow-[0_0_10px_rgba(255,0,85,0.2)]">
                                                <AlertTriangle size={12} /> BREACH
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        {session.evePresent ? (
                                            <span className="text-yellow-500 font-bold text-xs tracking-wide">
                                                ⚠️ DETECTED
                                            </span>
                                        ) : (
                                            <span className="text-dim text-xs opacity-50">None</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="text-xs font-mono text-dim opacity-50 truncate max-w-[120px] inline-block">
                                            {session.id}
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {sessions.length === 0 && (
                    <div className="text-center py-16 text-dim italic">
                        No session data found. Run a simulation to generate records.
                    </div>
                )}
            </motion.div>
        </div>
    );
}
