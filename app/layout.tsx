
import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Noto_Sans,
  Playfair_Display,
} from "next/font/google";
import "./globals.css";
import "react-phone-number-input/style.css";
import "react-datepicker/dist/react-datepicker.css";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";

const playfairDisplayHeading = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://navaldoctors.vercel.app"),

  title: {
    default: "Naval Doctors Healthcare Services | Naval, Biliran",
    template: "%s | Naval Doctors",
  },

  description:
    "Naval Doctors Healthcare Services provides healthcare services and patient appointment scheduling in Naval, Biliran, Philippines. Explore our services and PulmoCare respiratory symptom assessment.",

  applicationName: "Naval Doctors Healthcare Services",

  keywords: [
    "Naval Doctors",
    "Naval Doctors Healthcare Services",
    "Naval Doctors Philippines",
    "Naval Biliran healthcare",
    "medical clinic in Naval Biliran",
    "healthcare services in Biliran",
    "doctor in Naval Biliran",
    "PulmoCare",
    "pulmonary infection assessment",
    "respiratory symptom assessment",
    "patient appointment scheduling",
  ],

  authors: [
    {
      name: "Naval Doctors Healthcare Services",
    },
  ],

  creator: "Naval Doctors Healthcare Services",
  publisher: "Naval Doctors Healthcare Services",

  alternates: {
    canonical: "/",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "https://navaldoctors.vercel.app/",
    siteName: "Naval Doctors Healthcare Services",
    title: "Naval Doctors Healthcare Services | Naval, Biliran",
    description:
      "Explore healthcare services, patient appointment scheduling, and PulmoCare respiratory symptom assessment.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Naval Doctors Healthcare Services",
    description:
      "Healthcare services and PulmoCare respiratory symptom assessment in Naval, Biliran, Philippines.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "font-sans",
        notoSans.variable,
        playfairDisplayHeading.variable
      )}
    >
      <body
        className={cn(
          "min-h-screen bg-white font-sans antialiased dark:bg-dark-300",
          notoSans.variable
        )}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
