import type { Metadata } from "next";
import { Poppins } from 'next/font/google'
import "./globals.css";

import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "react-hot-toast";
import { ReduxProvider } from "@/store/provider";


// font imported form google font
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: "Homescape",
  description: "Homescape is a platform that helps you find the perfect place to rent and get a property.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider >
      <html lang="en">

        <body
          className={`${poppins.className}`}
        >
          <ReduxProvider>
            <Toaster />
            {children}
          </ReduxProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
