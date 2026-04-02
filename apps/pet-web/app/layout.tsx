import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Pet Ball",
  description: "A browser prototype for a real-time voice AI companion sphere."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-shell text-white antialiased">{children}</body>
    </html>
  );
}
