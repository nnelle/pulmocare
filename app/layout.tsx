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
  title: "Naval Doctors HCI",
  description:
    "A web application for pre-diagnosis of pulmonary infection and patient appointment scheduling.",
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