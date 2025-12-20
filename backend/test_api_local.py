from fastapi.testclient import TestClient
from .app.main import app
import sys
import os

# Add backend to path if needed (though running from backend folder is standard)
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

client = TestClient(app)

def test_api_flow():
    print("=== Testing QSecure API ===")
    
    # 1. Health verify
    resp = client.get("/")
    print(f"Health: {resp.status_code} {resp.json()}")
    assert resp.status_code == 200

    # 2. Simulate Secure
    print("\n[Switching to Secure Mode]")
    resp = client.post("/api/v1/simulate", json={"key_length": 50, "eve_present": False})
    data = resp.json()
    print(f"Simulate(Secure): {data['is_secure']} QBER={data['qber']}")
    assert data['is_secure'] == True
    assert data['success'] == True

    # 3. Encrypt
    msg = "Quantum Secret 123"
    print(f"\n[Encrypting] '{msg}'")
    resp = client.post("/api/v1/encrypt", json={"message": msg})
    enc_data = resp.json()
    print(f"Encrypted: ct={enc_data['ciphertext'][:20]}... iv={enc_data['iv']}")
    
    # 4. Decrypt
    print("\n[Decrypting]")
    resp = client.post("/api/v1/decrypt", json={
        "ciphertext": enc_data['ciphertext'],
        "iv": enc_data['iv']
    })
    dec_data = resp.json()
    print(f"Decrypted: '{dec_data['message']}'")
    assert dec_data['message'] == msg

    # 5. Simulate Attack
    print("\n[Switching to Eve Mode]")
    resp = client.post("/api/v1/simulate", json={"key_length": 50, "eve_present": True})
    data = resp.json()
    print(f"Simulate(Eve): {data['is_secure']} QBER={data['qber']}")
    assert data['is_secure'] == False

    # 6. Encrypt should fail
    print("\n[Encrypting with Compromised Key]")
    resp = client.post("/api/v1/encrypt", json={"message": "Should Fail"})
    print(f"Status: {resp.status_code} {resp.json()}")
    assert resp.status_code == 403

    print("\nALL API TESTS PASSED")

if __name__ == "__main__":
    test_api_flow()
