import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import Aer
from typing import List

class Bob:
    def __init__(self, n_qubits: int):
        self.n_qubits = n_qubits
        self.simulator = Aer.get_backend('aer_simulator')

    def generate_bases(self) -> List[int]:
        """Generate random measurement bases (0 for Z, 1 for X)."""
        return np.random.randint(0, 2, self.n_qubits).tolist()

    def measure_qubits(self, qubits: List[QuantumCircuit], bases: List[int]) -> List[int]:
        """Measure the qubits using the specified bases."""
        results = []
        for qc, basis in zip(qubits, bases):
            # Clone circuit to avoid modifying original if needed elsewhere
            circuit = qc.copy()
            
            # Apply basis transformation before measurement
            # If measuring in Z (basis 0): No change needed
            # If measuring in X (basis 1): Apply Hadamard to rotate X to Z
            if basis == 1:
                circuit.h(0)
            
            circuit.measure(0, 0)
            
            # Run simulation
            circ = transpile(circuit, self.simulator)
            job = self.simulator.run(circ, shots=1, memory=True)
            result = job.result()
            measured_bit = int(result.get_memory()[0])
            results.append(measured_bit)
            
        return results
