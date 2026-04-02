import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Pet Setup",
  description: "Create your AI pet profile, persona, and eye DNA."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
