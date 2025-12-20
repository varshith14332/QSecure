export interface SimulationResponse {
    success: boolean;
    qber: number;
    is_secure: boolean;
    message: string;
    key_sample?: string;
}

export interface EncryptionResponse {
    ciphertext: string;
    iv: string;
    auth_tag: string;
}

export interface DecryptionResponse {
    message: string;
}

export interface StatusResponse {
    key_available: boolean;
    key_timestamp: number;
}
