import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";

export const metadata: Metadata = {
  title: "ProofPort — On-chain proof, verified.",
  description:
    "ProofPort is the trust layer for real-world bounties on Portaldot. Sponsors lock POT, workers submit signed evidence, verifiers reach quorum — rewards release on-chain.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
