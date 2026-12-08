import axios from 'axios';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { SimulationResponse, EncryptionResponse, DecryptionResponse, StatusResponse } from '../types/index';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://q-secure-871835679315.asia-south1.run.app').replace(/\/+$/, '');
const API_URL = `${API_BASE_URL}/api/v1`;


const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

async function getAuthToken(): Promise<string> {
    if (auth.currentUser) {
        const freshToken = await auth.currentUser.getIdToken();
        localStorage.setItem("token", freshToken);
        return freshToken;
    }

    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
        throw new Error("Not authenticated");
    }
    return storedToken;
}

async function parseError(res: Response, fallback: string): Promise<string> {
    try {
        const body = await res.json();
        if (body?.detail) return String(body.detail);
    } catch {
        // Ignore non-JSON error responses
    }
    return `${fallback} (${res.status})`;
}

export const startSession = async () => {
    const token = await getAuthToken();

    const res = await fetch(
        `${API_URL}/start-session`,
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        }
    );

    if (!res.ok) {
        throw new Error(await parseError(res, "Failed to start session"));
    }

    return res.json();
};

export async function fetchMySessions() {
    const token = await getAuthToken();

    const res = await fetch(
        `${API_URL}/sessions/me`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    if (!res.ok) {
        throw new Error(await parseError(res, "Failed to load sessions"));
    }
    return res.json();
}

export interface RecordSessionPayload {
    key_length: number;
    qber: number;
    is_secure: boolean;
    eve_present: boolean;
}

export async function recordSession(payload: RecordSessionPayload) {
    const token = await getAuthToken();

    const res = await fetch(
        `${API_URL}/sessions/record`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
        }
    );

    if (res.status === 404 && auth.currentUser) {
        const docRef = await addDoc(collection(db, "sessions"), {
            userId: auth.currentUser.uid,
            keyLength: payload.key_length,
            qber: payload.qber,
            isSecure: payload.is_secure,
            evePresent: payload.eve_present,
            createdAt: serverTimestamp(),
        });
        if (payload.eve_present || !payload.is_secure) {
            await addDoc(collection(db, "attacks"), {
                userId: auth.currentUser.uid,
                sessionId: docRef.id,
                qber: payload.qber,
                detectedAt: serverTimestamp(),
            });
        }
        return { id: docRef.id, message: "Session recorded" };
    }

    if (!res.ok) {
        throw new Error(await parseError(res, "Failed to record session"));
    }
    return res.json();
}

export const runSimulation = async (keyLength: number, evePresent: boolean): Promise<SimulationResponse> => {
    const response = await api.post<SimulationResponse>('/simulate', { key_length: keyLength, eve_present: evePresent });
    return response.data;
};

export const encryptMessage = async (message: string): Promise<EncryptionResponse> => {
    const response = await api.post<EncryptionResponse>('/encrypt', { message });
    return response.data;
};

export const decryptMessage = async (ciphertext: string, iv: string): Promise<DecryptionResponse> => {
    const response = await api.post<DecryptionResponse>('/decrypt', { ciphertext, iv });
    return response.data;
};

export const getStatus = async (): Promise<StatusResponse> => {
    const response = await api.get<StatusResponse>('/status');
    return response.data;
};

export interface AnalysisResponse {
    report: string;
}

export const analyzeSecurity = async (qber: number, isSecure: boolean, evePresent: boolean): Promise<AnalysisResponse> => {
    const response = await api.post<AnalysisResponse>('/analyze', { qber, is_secure: isSecure, eve_present: evePresent });
    return response.data;
};

export interface AnalyticsMetrics {
    totalSessions: number;
    secureSessions: number;
    compromisedSessions: number;
    eveDetected: number;
    averageQBER: number;
}

export interface QBERPoint {
    time: number;
    qber: number;
}

export async function fetchAnalytics(): Promise<AnalyticsMetrics> {
    const token = await getAuthToken();
    const res = await fetch(`${API_URL}/analytics/me`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error(await parseError(res, "Failed to fetch analytics"));
    return res.json();
}

export async function fetchQBERTimeline(): Promise<QBERPoint[]> {
    const token = await getAuthToken();
    const res = await fetch(`${API_URL}/analytics/qber`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error(await parseError(res, "Failed to fetch timeline"));
    return res.json();
}

export default api;
