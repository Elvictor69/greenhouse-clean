import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";


const geistSans = Geist({
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Invernadero IoT",
  description: "Dashboard de control del invernadero",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Usamos .className para evitar diferencias SSR/Cliente
  const bodyClass = `${geistSans.className} ${geistMono.className} antialiased`;

  return (
    <html lang="es">
      <body className={bodyClass}>{children}</body>
    </html>
  );
}
