import React from 'react';
import { loginWithGoogle } from '../services/auth';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';

export const Login: React.FC = () => {
    const navigate = useNavigate();
    const [error, setError] = React.useState("");

    const handleLogin = async () => {
        try {
            await loginWithGoogle();
            navigate('/');
        } catch (err: any) {
            console.error(err);
            // If in placeholder mode, auth will fail. We can allow bypass for demo if needed.
            if (err.code === 'auth/api-key-not-valid. Please pass a valid ApiKey.') {
                setError("Firebase not configured. Check .env.");
            } else {
                setError("Login Failed. " + err.message);
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-bg relative overflow-hidden">
            {/* Background Animation */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-5"></div>

            <div className="panel max-w-md w-full text-center z-10 border-primary shadow-[0_0_50px_rgba(0,255,157,0.1)]">
                <div className="flex justify-center mb-6">
                    <Shield size={64} color="var(--color-primary)" />
                </div>

                <h1 className="text-4xl font-bold mb-2 glow-text" style={{ color: 'white' }}>QSecure</h1>
                <p className="text-dim mb-8">Quantum-Safe Communication Platform</p>

                <button
                    onClick={handleLogin}
                    className="w-full bg-white text-black font-bold py-3 rounded flex items-center justify-center gap-3 hover:bg-gray-200 transition-colors"
                >
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
                    Sign in with Google
                </button>

                {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}

                <div className="mt-8 pt-6 border-t border-gray-800 text-xs text-dim">
                    <p>Secured by BB84 Quantum Protocol</p>
                </div>
            </div>
        </div>
    );
};
