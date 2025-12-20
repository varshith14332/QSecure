import React from 'react';
import { RadioReceiver, Database } from 'lucide-react';

interface BobPanelProps {
    keySample?: string;
    isSecure: boolean;
}

export const BobPanel: React.FC<BobPanelProps> = ({ keySample, isSecure }) => {
    return (
        <div className="panel h-full flex flex-col border-secondary">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-800 pb-4">
                <div className="p-2 bg-secondary/10 rounded-full" style={{ background: 'rgba(0, 210, 255, 0.1)' }}>
                    <RadioReceiver size={24} color="var(--color-secondary)" />
                </div>
                <div>
                    <h2 className="text-xl font-bold">Bob (Receiver)</h2>
                    <p className="text-xs text-dim">Measurement Station</p>
                </div>
            </div>

            <div className="space-y-6 flex-1">
                <div className="p-4 bg-gray-900 rounded border border-gray-800">
                    <h3 className="text-sm text-dim mb-2 uppercase flex items-center gap-2">
                        <Database size={14} /> Key Storage
                    </h3>

                    {keySample ? (
                        <div className="space-y-2">
                            <p className="text-xs text-dim">Sifted Key Fragment:</p>
                            <div className="font-mono text-xs break-all text-secondary" style={{ color: 'var(--color-secondary)' }}>
                                {keySample}
                            </div>
                            <div className="mt-2 text-xs text-green-400">
                                ✓ Key Synchronized
                            </div>
                        </div>
                    ) : (
                        <div className="text-xs text-dim italic py-4 text-center">
                            Waiting for quantum transmission...
                        </div>
                    )}
                </div>

                <div className="text-xs text-dim">
                    <p>Status:</p>
                    <span className={isSecure ? 'text-green-400' : 'text-red-400'}>
                        {isSecure ? 'Ready to Decrypt' : 'Channel Insecure / Idle'}
                    </span>
                </div>
            </div>
        </div>
    );
};
