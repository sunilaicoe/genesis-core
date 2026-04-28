import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Sandbox Preview — Genesis",
  description: "Live mockup sandbox preview",
};

/**
 * Standalone layout for /sandbox/* routes.
 * Includes globals.css for Tailwind. COEP/COOP headers are
 * applied via next.config.mjs so WebContainer can boot here.
 */
export default function SandboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className="bg-white text-gray-900"
        style={{
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", system-ui, sans-serif',
          margin: 0,
          padding: 0,
        }}
      >
        {children}
      </body>
    </html>
  );
}
