import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import RegistrarSW from "./componentes/registrarSW";
import HeaderCacaoExpress from "./headerCacaoExpress";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "CacaoExpress | Descubre Tabasco",
  description: "Explora los municipios, atractivos turísticos y riqueza cultural de Tabasco.",
  icons: {
    icon: "/CE_LOGO.svg",
    shortcut: "/CE_LOGO.svg",
    apple: "/CE_LOGO.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <HeaderCacaoExpress />
        <main className="flex-1">{children}</main>
        <RegistrarSW />
      </body>
    </html>
  );
}
