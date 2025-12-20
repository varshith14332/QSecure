import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface EveToggleProps {
    isActive: boolean;
    onToggle: () => void;
}

export const EveToggle: React.FC<EveToggleProps> = ({ isActive, onToggle }) => {
    return (
        <div className="flex flex-col items-center gap-2 my-4">
            <button
                onClick={onToggle}
                className={`flex items-center gap-3 px-6 py-3 rounded-full border transition-all duration-300 ${isActive
                        ? 'bg-danger/20 border-danger text-danger shadow-[0_0_20px_rgba(255,0,85,0.3)]'
                        : 'bg-gray-900 border-gray-700 text-gray-500 hover:border-gray-500'
                    }`}
                style={{
                    borderColor: isActive ? 'var(--color-danger)' : undefined,
                    color: isActive ? 'var(--color-danger)' : undefined,
                    backgroundColor: isActive ? 'rgba(255, 0, 85, 0.1)' : undefined
                }}
            >
                {isActive ? <Eye size={20} /> : <EyeOff size={20} />}
                <span className="font-mono font-bold uppercase">
                    {isActive ? 'Eavesdropper Active' : 'Channel Secure'}
                </span>
            </button>
            <p className="text-xs text-dim">
                {isActive ? 'Eve is measuring qubits & introducing errors.' : 'No interference detected.'}
            </p>
        </div>
    );
};
