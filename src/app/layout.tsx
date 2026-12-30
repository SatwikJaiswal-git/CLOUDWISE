import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "cloudwise. — ABES Cloud Cost & Elasticity Advisor",
  description:
    "Service-model, deployment-model, monthly cost comparison, and 24-hour elastic scaling simulator using the fictional ABES Cloud rate card.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('cloudwise-theme');
    if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-mesh-wash min-h-screen flex flex-col font-sans">
        <AmbientBackdrop />
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="mt-8 border-t border-black/10 bg-white/70 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-neutral-500 sm:flex-row sm:px-6 lg:px-8">
            <p className="font-medium text-neutral-700">
              <strong className="font-extrabold text-[#141414]">
                cloudwise<span className="text-[#FF6A3D]">.</span>
              </strong>{" "}
              · Cloud Hackathon 2026 · Problem 2 (ABES Engineering College)
            </p>
            <p>
              Simulated costs on the fictional{" "}
              <span className="font-mono text-[#34B87E]">{"{ ABES Cloud }"}</span> rate card — nothing is really charged.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
