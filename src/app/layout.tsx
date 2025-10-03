import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    template: '%s | Inova-Stock',
    default: 'Inova-Stock - Sistema de Gestão de Estoque'
  },
  description: "Sistema completo de gestão de estoque e vendas - Inova-Stock",
  keywords: ['estoque', 'vendas', 'gestão', 'inova-stock'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={inter.className}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}