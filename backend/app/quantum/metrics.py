from typing import List, Tuple

def filter_sifted_key(alice_bits: List[int], alice_bases: List[int], 
                     bob_bits: List[int], bob_bases: List[int]) -> Tuple[List[int], List[int]]:
    """
    Keep bits where Alice and Bob used the same basis.
    Returns (Alice's sifted key, Bob's sifted key).
    """
    sifted_alice = []
    sifted_bob = []

    if len(alice_bits) != len(bob_bits):
        raise ValueError("Bit length mismatch")

    for a_bit, a_base, b_bit, b_base in zip(alice_bits, alice_bases, bob_bits, bob_bases):
        if a_base == b_base:
            sifted_alice.append(a_bit)
            sifted_bob.append(b_bit)

    return sifted_alice, sifted_bob

def calculate_qber(key1: List[int], key2: List[int]) -> float:
    """
    Calculate Quantum Bit Error Rate (QBER).
    Fraction of bits that mismatch in the sifted key.
    """
    if not key1 or not key2:
        return 0.0
    
    if len(key1) != len(key2):
        raise ValueError("Key length mismatch for QBER calculation")

    errors = sum(1 for b1, b2 in zip(key1, key2) if b1 != b2)
    return errors / len(key1)
