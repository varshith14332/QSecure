import React, { useState } from 'react';
import { AlicePanel } from '../components/AlicePanel';
import { BobPanel } from '../components/BobPanel';
import { EveToggle } from '../components/EveToggle';
import { SecurityStatus } from '../components/SecurityStatus';
import { runSimulation } from '../services/api';
import { getCurrentUser } from '../services/auth';
import { logSession, logAttack } from '../services/firestoreLogger';
import { Activity } from 'lucide-react';

export const Simulator: React.FC = () => {
    const [keyLength, setKeyLength] = useState(100);
    const [evePresent, setEvePresent] = useState(false);
    const [loading, setLoading] = useState(false);

    // Results
    const [qber, setQber] = useState(0);
    const [isSecure, setIsSecure] = useState(true);
    const [description, setDescription] = useState("System Idle. Ready to simulate.");
    const [aliceKey, setAliceKey] = useState<string | undefined>(undefined);

    const handleSimulation = async () => {
        setLoading(true);
        try {
            const result = await runSimulation(keyLength, evePresent);
            setQber(result.qber);
            setIsSecure(result.is_secure);
            setDescription(result.message);
            setAliceKey(result.key_sample);

            // Log to Firestore if user is authenticated
            const user = getCurrentUser();
            if (user) {
                await logSession({
                    userId: user.uid,
                    keyLength: keyLength,
                    evePresent: evePresent,
                    qber: result.qber,
                    isSecure: result.is_secure
                });

                if (evePresent || !result.is_secure) {
                    await logAttack({
                        userId: user.uid,
                        qber: result.qber,
                        detected: !result.is_secure
                    });
                }
            }
        } catch (error) {
            console.error(error);
            setDescription("Error connecting to Quantum Backend.");
            setIsSecure(false);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-6">
            <header className="mb-8 flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-lg border border-primary/50">
                    <Activity size={32} color="var(--color-primary)" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold glow-text" style={{ color: 'white' }}>QSecure Simulator</h1>
                    <p className="text-dim">Quantum Key Distribution Protocol (BB84)</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                {/* Left: Alice */}
                <div className="md:col-span-1">
                    <AlicePanel
                        keyLength={keyLength}
                        setKeyLength={setKeyLength}
                        onSimulate={handleSimulation}
                        keySample={aliceKey}
                        loading={loading}
                    />
                </div>

                {/* Center: Channel & Security */}
                <div className="md:col-span-2 flex flex-col">
                    <SecurityStatus
                        isSecure={isSecure}
                        qber={qber}
                        description={description}
                    />

                    <div className="flex-1 flex items-center justify-center p-6 relative">
                        {/* Channel Visualization Lines */}
                        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-primary via-white to-secondary opacity-20 transform -translate-y-1/2 z-0"></div>

                        <div className="z-10 bg-bg p-4 rounded-xl border border-gray-800">
                            <EveToggle isActive={evePresent} onToggle={() => setEvePresent(!evePresent)} />
                        </div>
                    </div>
                </div>

                {/* Right: Bob */}
                <div className="md:col-span-1">
                    <BobPanel keySample={aliceKey} isSecure={isSecure} />
                </div>
            </div>
        </div>
    );
};
