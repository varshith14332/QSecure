from dataclasses import dataclass
from typing import List, Optional, Tuple
from .alice import Alice
from .bob import Bob
from .eve import Eve
from .metrics import calculate_qber, filter_sifted_key

@dataclass
class SimulationResult:
    alice_key: List[int]
    bob_key: List[int]
    qber: float
    is_secure: bool
    description: str

class BB84Protocol:
    def __init__(self, key_length: int = 100, eve_present: bool = False):
        self.key_length = key_length
        self.eve_present = eve_present
        self.alice = Alice(key_length)
        self.bob = Bob(key_length)
        self.eve = Eve(key_length) if eve_present else None

    def run(self) -> SimulationResult:
        # 1. Alice prepares qubits
        alice_bits = self.alice.generate_bits()
        alice_bases = self.alice.generate_bases()
        qubits = self.alice.prepare_qubits(alice_bits, alice_bases)

        # 2. Transmission (Eve interception?)
        if self.eve_present and self.eve:
            qubits = self.eve.intercept(qubits)

        # 3. Bob measures qubits
        bob_bases = self.bob.generate_bases()
        bob_results = self.bob.measure_qubits(qubits, bob_bases)

        # 4. Sifting
        sifted_alice, sifted_bob = filter_sifted_key(
            alice_bits, alice_bases, bob_results, bob_bases
        )

        # 5. QBER Calculation
        qber = calculate_qber(sifted_alice, sifted_bob)

        # 6. Security Check (Threshold ~ 11% for BB84, but we use stricter 5% for demo)
        SECURITY_THRESHOLD = 0.05
        is_secure = qber < SECURITY_THRESHOLD
        
        description = "Secure Channel" if is_secure else "Eavesdropper Detected! Key Discarded."

        return SimulationResult(
            alice_key=sifted_alice if is_secure else [],
            bob_key=sifted_bob if is_secure else [],
            qber=qber,
            is_secure=is_secure,
            description=description
        )
