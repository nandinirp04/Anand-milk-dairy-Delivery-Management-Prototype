import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anand Milk Dairy Prototype",
  description: "Frontend prototype for dairy delivery and distribution management.",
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

