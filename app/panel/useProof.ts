import { useEffect, useState } from 'react';
import { solveProof } from './api';

/**
 * Keeps one proof of work solving ahead of time. Each proof is good for one
 * send, so `take` hands the ready one over and starts the next.
 */
class ProofPool {
  #next: Promise<string | null> | null = null;

  warm(): void {
    this.#next ??= solveProof();
  }

  take(): Promise<string | null> {
    const current = this.#next ?? solveProof();
    this.#next = solveProof();
    return current;
  }
}

/** Starts working as soon as the form that needs it opens. */
export function useProof(): ProofPool {
  const [pool] = useState(() => new ProofPool());
  useEffect(() => {
    pool.warm();
  }, [pool]);
  return pool;
}
