import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RouteLoadingOverlay } from "@/components/layout/RouteLoadingOverlay";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "TaxAdvisor — Find the Right Tax Software",
  description:
    "AI-assisted tax software recommendations. Compare products, answer a quick questionnaire, and find the perfect fit for your tax situation.",
};

// Applied before paint to avoid a flash of the wrong theme / language.
const themeScript = `
(function() {
  try {
    var theme = localStorage.getItem('theme');
    if (!theme) {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    if (theme === 'dark') document.documentElement.classList.add('dark');
    var locale = localStorage.getItem('locale');
    if (locale) document.documentElement.lang = locale;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans`} suppressHydrationWarning>
        <div className="ambient" aria-hidden="true">
          <div className="ambient-blob ambient-blob--1" />
          <div className="ambient-blob ambient-blob--2" />
          <div className="ambient-blob ambient-blob--3" />
        </div>
        <Providers>
          <RouteLoadingOverlay />
          <Navbar />
          <main className="min-h-[calc(100vh-4rem)]">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
