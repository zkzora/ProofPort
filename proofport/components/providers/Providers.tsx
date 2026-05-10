"use client";

import { ProofPortProvider } from "@/lib/store";
import { Web3Provider } from "./Web3Provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ProofPortProvider>
      <Web3Provider>{children}</Web3Provider>
    </ProofPortProvider>
  );
}
