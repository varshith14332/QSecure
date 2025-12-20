import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import Aer
from typing import List

class Eve:
    def __init__(self, n_qubits: int):
        self.n_qubits = n_qubits
        self.simulator = Aer.get_backend('aer_simulator')

    def intercept(self, qubits: List[QuantumCircuit]) -> List[QuantumCircuit]:
        """
        Intercept qubits, measure them in random bases, and prepare new qubits 
        based on the measurement results (Intercept-Resend Attack).
        """
        new_qubits = []
        # Eve creates random bases
        eve_bases = np.random.randint(0, 2, len(qubits)).tolist()

        for qc, basis in zip(qubits, eve_bases):
            # 1. Measure the incoming qubit
            circuit = qc.copy()
            if basis == 1:
                circuit.h(0)
            circuit.measure(0, 0)
            
            circ = transpile(circuit, self.simulator)
            job = self.simulator.run(circ, shots=1, memory=True)
            measured_bit = int(job.result().get_memory()[0])

            # 2. Prepare a new qubit based on measurement (Resend)
            new_qc = QuantumCircuit(1, 1)
            if measured_bit == 1:
                new_qc.x(0)
            
            # Apply the same basis she used to measure (assuming she sends what she measured)
            if basis == 1:
                new_qc.h(0)
            
            new_qubits.append(new_qc)
            
        return new_qubits
