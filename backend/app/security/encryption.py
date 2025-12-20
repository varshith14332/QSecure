import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from typing import Tuple

class AESCipher:
    @staticmethod
    def encrypt(key_bytes: bytes, plaintext: str) -> Tuple[bytes, bytes, bytes]:
        """
        Encrypts plaintext using AES-GCM.
        Returns (ciphertext, iv, tag).
        Note: AESGCM.encrypt returns ciphertext + tag appended.
        """
        aesgcm = AESGCM(key_bytes)
        iv = os.urandom(12) # Recommended IV length for GCM
        
        # Encrypt
        ciphertext_with_tag = aesgcm.encrypt(iv, plaintext.encode(), None)
        
        # In cryptography library, tag is appended to the ciphertext
        # But we can just return the bundle or split if needed by frontend
        # For simplicity, we return the whole blob as ciphertext usually,
        # but let's separate for clarity if requested.
        # Actually, standard practice with this lib is to keep them together.
        # But to match the schema (ciphertext, iv, tag), let's split.
        
        return ciphertext_with_tag, iv

    @staticmethod
    def decrypt(key_bytes: bytes, ciphertext_with_tag: bytes, iv: bytes) -> str:
        """
        Decrypts ciphertext using AES-GCM.
        """
        aesgcm = AESGCM(key_bytes)
        plaintext_bytes = aesgcm.decrypt(iv, ciphertext_with_tag, None)
        return plaintext_bytes.decode()
