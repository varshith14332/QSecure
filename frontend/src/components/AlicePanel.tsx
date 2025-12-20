import React from 'react';
import { Send, Zap } from 'lucide-react';

interface AlicePanelProps {
    keyLength: number;
    setKeyLength: (n: number) => void;
    onSimulate: () => void;
    keySample?: string;
    loading: boolean;
}

export const AlicePanel: React.FC<AlicePanelProps> = ({ keyLength, setKeyLength, onSimulate, keySample, loading }) => {
    return (
        <div className="panel h-full flex flex-col">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-800 pb-4">
                <div className="p-2 bg-primary/10 rounded-full" style={{ background: 'rgba(0, 255, 157, 0.1)' }}>
                    <Send size={24} color="var(--color-primary)" />
                </div>
                <div>
                    <h2 className="text-xl font-bold">Alice (Sender)</h2>
                    <p className="text-xs text-dim">Quantum Source</p>
                </div>
            </div>

            <div className="space-y-6 flex-1">
                <div>
                    <label className="block text-sm text-dim mb-2 uppercase tracking-wide">Key Length (Qubits)</label>
                    <input
                        type="number"
                        value={keyLength}
                        onChange={(e) => setKeyLength(Math.max(10, parseInt(e.target.value) || 0))}
                        min="10"
                        max="1000"
                    />
                </div>

                <button
                    onClick={onSimulate}
                    disabled={loading}
                    className="btn w-full flex items-center justify-center gap-2 py-4"
                >
                    <Zap size={18} />
                    {loading ? 'Transmitting...' : 'Start QKD Protocol'}
                </button>

                {keySample && (
                    <div className="mt-4 animate-fade-in">
                        <label className="block text-sm text-dim mb-2">Generated Key (Alice):</label>
                        <div className="bg-black/40 p-3 rounded font-mono text-xs break-all border border-gray-800 text-primary" style={{ color: 'var(--color-primary)' }}>
                            {keySample}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
