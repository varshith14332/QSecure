import axios from 'axios';
import type { SimulationResponse, EncryptionResponse, DecryptionResponse, StatusResponse } from '../types/index';

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/v1`;


const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const startSession = async () => {
    const token = localStorage.getItem("token");

    // Using axios instance instead of fetch to maintain consistency with base URL config
    // but using the provided logic pattern regarding Authorization header.
    // Note: Standard axios instance usage would be cleaner, but adhering to user request logic for now.

    // Since user provided fetch logic with imports, I will adapt it to the existing file style or include it directly.
    // The user explicitly asked to "add this... code", so I will add it as an export.

    const res = await fetch(
        `${API_URL}/start-session`,
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        }
    );

    return res.json();
};

export async function fetchMySessions() {
    const token = localStorage.getItem("token");

    const res = await fetch(
        `${API_URL}/sessions/me`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    if (!res.ok) throw new Error("Unauthorized");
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
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_URL}/analytics/me`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to fetch analytics");
    return res.json();
}

export async function fetchQBERTimeline(): Promise<QBERPoint[]> {
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_URL}/analytics/qber`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to fetch timeline");
    return res.json();
}

export default api;
