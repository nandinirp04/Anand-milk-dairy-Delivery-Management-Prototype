import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anand Milk Dairy",
  description: "Manage routes, shops, drivers and daily dairy delivery operations.",
  icons: {
    icon: "/images/anand-milk-dairy-logo.jpeg",
    shortcut: "/images/anand-milk-dairy-logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}

