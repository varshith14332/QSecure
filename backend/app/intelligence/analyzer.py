from google import genai
import os
from typing import Optional


class SecurityAnalyzer:
    _initialized = False
    _client: Optional[genai.Client] = None
    _model_name: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    @classmethod
    def initialize(cls):
        api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        if api_key:
            try:
                cls._client = genai.Client(api_key=api_key)
                cls._initialized = True
                print("[Intelligence] Gemini API initialized.")
            except Exception as e:
                cls._client = None
                cls._initialized = False
                print(f"[Intelligence] Failed to initialize Gemini API: {e}")
        else:
            cls._client = None
            cls._initialized = False
            print("[Intelligence] No GEMINI_API_KEY/GOOGLE_API_KEY found. Analyzer disabled.")

    @classmethod
    def generate_report(cls, qber: float, is_secure: bool, eve_present: bool) -> str:
        if not cls._initialized or cls._client is None:
            # Fallback static report
            if is_secure:
                return f"System Secure. QBER is {qber:.2%}, which is below the threshold. No anomalies detected."
            else:
                return f"SECURITY ALERT. QBER is {qber:.2%}, exceeding safe limits. High probability of interception."

        try:
            prompt = (
                f"You are a Quantum Security Expert. Analyze this BB84 QKD session:\n"
                f"- Quantum Bit Error Rate (QBER): {qber:.2%}\n"
                f"- Security Status: {'SECURE' if is_secure else 'COMPROMISED'}\n"
                f"- Eve Detected (Simulation Truth): {eve_present}\n\n"
                "Explain what this means in simple terms for a non-technical user. "
                "If compromised, explain the likely attack method (Intercept-Resend). "
                "Keep it under 3 sentences."
            )
            response = cls._client.models.generate_content(
                model=cls._model_name,
                contents=prompt,
            )
            return response.text or "No analysis returned."
        except Exception as e:
            return f"Error generating report: {str(e)}"


# Initialize on module load
SecurityAnalyzer.initialize()
