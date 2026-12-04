import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import "./globals.css";
import PageTransition from "@/components/PageTransition";
import ScrollSetup from "@/components/ScrollSetup";
import HomeHeader from "@/components/home/HomeHeader";
import HomeFooter from "@/components/home/HomeFooter";
import { getShutterSettings, getSingletonBlock } from "@/lib/data";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Velvet Keepsake — Sri Lanka's Finest Wedding Photography",
    template: "%s · Velvet Keepsake",
  },
  description:
    "Sri Lanka's finest wedding photography — island-wide coverage from Colombo and Kandy to Galle, Ella, and beyond.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [menu, shutter] = await Promise.all([getSingletonBlock("menu"), getShutterSettings()]);

  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col antialiased">
        <ScrollSetup />
        <HomeHeader menuBackground={menu.image} />
        <main className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        <HomeFooter
          shutterContact={{
            phone: shutter.shutter_phone,
            email: shutter.shutter_email,
            address: shutter.shutter_address,
          }}
        />
      </body>
    </html>
  );
}
