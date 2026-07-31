import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Orita Provider Resolution Starter",
  description: "Next.js starter for the Orita Provider Resolution API",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
        {children}
      </body>
    </html>
  );
}
