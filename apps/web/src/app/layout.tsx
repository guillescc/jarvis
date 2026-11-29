import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"Jarvis AI — Personal AI Workspace",description:"Your local-first AI command center."};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="es"><body>{children}</body></html>;
}
