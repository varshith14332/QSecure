from typing import List, Optional
import time

class KeyManager:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(KeyManager, cls).__new__(cls)
            cls._instance.current_key: Optional[List[int]] = None
            cls._instance.key_timestamp: float = 0.0
            cls._instance.is_valid: bool = False
        return cls._instance

    def set_key(self, key: List[int]):
        """Set a new active quantum key."""
        self.current_key = key
        self.key_timestamp = time.time()
        self.is_valid = True

    def get_key(self) -> Optional[List[int]]:
        """Get the current active key if valid."""
        if self.is_valid:
            return self.current_key
        return None

    def discard_key(self):
        """Discard the current key (e.g., after use or compromise)."""
        self.current_key = None
        self.is_valid = False

    def get_key_bytes(self) -> Optional[bytes]:
        """Convert the bit list key to bytes for encryption."""
        if not self.is_valid or not self.current_key:
            return None
        
        # Convert list of bits to string, then int, then bytes
        # We need at least 32 bytes for AES-256, or 16 for AES-128
        # If key is too short, we might need to hash it or pad it. 
        # For this demo, we can assume SHA256 hashing of the bits to get a 32-byte key.
        
        key_str = "".join(map(str, self.current_key))
        # Simple transformation to bytes
        import hashlib
        return hashlib.sha256(key_str.encode()).digest()

# Global instance
key_manager = KeyManager()
