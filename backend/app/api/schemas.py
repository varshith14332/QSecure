from pydantic import BaseModel
from typing import List, Optional

# Simulation Schemas
class SimulationRequest(BaseModel):
    key_length: int = 100
    eve_present: bool = False

class SimulationResponse(BaseModel):
    success: bool
    qber: float
    is_secure: bool
    message: str
    key_sample: Optional[str] = None

# Analysis Schemas
class AnalysisRequest(BaseModel):
    qber: float
    is_secure: bool
    eve_present: bool

class AnalysisResponse(BaseModel):
    report: str

class AnalyticsMetrics(BaseModel):
    totalSessions: int
    secureSessions: int
    compromisedSessions: int
    eveDetected: int
    averageQBER: float

class QBERPoint(BaseModel):
    time: int
    qber: float

# Encryption Schemas
class EncryptionRequest(BaseModel):
    message: str

class EncryptionResponse(BaseModel):
    ciphertext: str 
    iv: str 
    auth_tag: str 
    
class DecryptionRequest(BaseModel):
    ciphertext: str 
    iv: str 
    
class DecryptionResponse(BaseModel):
    message: str
   
class StatusResponse(BaseModel):
    key_available: bool
    key_timestamp: float
