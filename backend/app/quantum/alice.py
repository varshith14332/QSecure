import numpy as np
from qiskit import QuantumCircuit
from typing import List

class Alice:
    def __init__(self, n_qubits: int):
        self.n_qubits = n_qubits

    def generate_bits(self) -> List[int]:
        """Generate random bits (0 or 1)."""
        return np.random.randint(0, 2, self.n_qubits).tolist()

    def generate_bases(self) -> List[int]:
        """Generate random bases (0 for 'Z' standard, 1 for 'X' hadamard)."""
        return np.random.randint(0, 2, self.n_qubits).tolist()

    def prepare_qubits(self, bits: List[int], bases: List[int]) -> List[QuantumCircuit]:
        """Prepare qubits based on bits and bases."""
        qubits = []
        for bit, basis in zip(bits, bases):
            qc = QuantumCircuit(1, 1)
            
            # Encode bit state
            if bit == 1:
                qc.x(0)
            
            # Apply basis
            # Basis 0 (Z): Do nothing (default |0> or |1>)
            # Basis 1 (X): Apply Hadamard to create |+> or |->
            if basis == 1:
                qc.h(0)
            
            qubits.append(qc)
        return qubits
