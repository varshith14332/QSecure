import sys
import os

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.quantum.bb84 import BB84Protocol

def run_test():
    print("=== Testing QSecure Quantum Core ===")
    
    # Test 1: Secure Channel (No Eve)
    print("\n[Test 1] Running BB84 without Eve...")
    protocol = BB84Protocol(key_length=50, eve_present=False)
    result = protocol.run()
    
    print(f"Alice Key: {result.alice_key[:10]}...")
    print(f"Bob Key:   {result.bob_key[:10]}...")
    print(f"QBER:      {result.qber:.2f}")
    print(f"Status:    {result.description}")
    
    if result.is_secure and result.qber < 0.01:
        print("PASS: Channel is secure and low QBER.")
    else:
        print("FAIL: Expected secure channel.")

    # Test 2: Insecure Channel (With Eve)
    print("\n[Test 2] Running BB84 with Eve...")
    protocol_eve = BB84Protocol(key_length=50, eve_present=True)
    result_eve = protocol_eve.run()
    
    print(f"Alice Key: {result_eve.alice_key[:10]}... (Should be empty if discarded)")
    print(f"QBER:      {result_eve.qber:.2f}")
    print(f"Status:    {result_eve.description}")
    
    if not result_eve.is_secure and result_eve.qber > 0.10:
        print("PASS: Detected Eve (high QBER) and discarded key.")
    else:
        print("FAIL: Expected security breach detection.")

if __name__ == "__main__":
    run_test()
