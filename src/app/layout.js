import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import RegistrarSW from "./componentes/registrarSW";
import MapaTabasco from "./componentes/MapaTabasco";
import Link from "next/link";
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
  title: "CacaoExpress",
  description: "¿A dónde nos llevará el CacaoExpress? Descúbrelo en nuestra página web.",
  icons: {
    icon: "/CE_LOGO.svg",
    shortcut: "/CE_LOGO.svg",
    apple: "/CE_LOGO.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <HeaderCacaoExpress />
            <section className="mt-20 p-6 bg-white shadow-md ">
          <div>
            <h2>Bienvenido a CacaoExpress</h2>
            <MapaTabasco />
          </div>
        </section>
        <RegistrarSW />

        {children}</body>
    </html>
  );
}
