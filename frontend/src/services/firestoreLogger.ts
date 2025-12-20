import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export interface SessionLog {
    userId: string;
    keyLength: number;
    qber: number;
    isSecure: boolean;
    evePresent: boolean;
}

export interface AttackLog {
    userId: string;
    qber: number;
    detected: boolean;
}

/**
 * Logs a completed QKD session.
 */
export const logSession = async (data: SessionLog) => {
    try {
        await addDoc(collection(db, 'sessions'), {
            ...data,
            timestamp: serverTimestamp()
        });
        console.log("Session logged to Firestore");
    } catch (e) {
        console.error("Error logging session:", e);
    }
};

/**
 * Logs a detected eavesdropping attack.
 */
export const logAttack = async (data: AttackLog) => {
    try {
        await addDoc(collection(db, 'attacks'), {
            ...data,
            timestamp: serverTimestamp(),
            severity: data.qber > 0.15 ? 'HIGH' : 'MEDIUM'
        });
        console.log("Attack logged to Firestore");
    } catch (e) {
        console.error("Error logging attack:", e);
    }
};
