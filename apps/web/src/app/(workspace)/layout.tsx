import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
const links=[["◈","Dashboard","/dashboard"],["✳","Chat","/chat"],["▦","Proyectos","/projects"],["⌘","Dispositivos","/devices"],["◇","Aprobaciones","/approvals"]];
export default async function WorkspaceLayout({children}:{children:React.ReactNode}){
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); const email=user?.email??"Cuenta Jarvis";
 return <div className="shell"><aside className="sidebar">
  <Link href="/dashboard" className="brand"><span className="brand-mark">J</span><span><span className="brand-name">JARVIS AI</span><span className="brand-sub" style={{display:"block"}}>PERSONAL INTELLIGENCE</span></span></Link>
  <div><div className="nav-label">WORKSPACE</div><nav className="nav">{links.map(([icon,label,href])=><Link key={href} href={href}><span className="nav-icon">{icon}</span>{label}</Link>)}</nav></div>
  <div><div className="nav-label">SYSTEM</div><nav className="nav"><Link href="/devices"><span className="nav-icon">⌁</span>Agente local</Link><Link href="/dashboard"><span className="nav-icon">⚙</span>Configuración</Link></nav></div>
  <div className="side-bottom beta-card"><strong>✦ Beta privada</strong><p>Acceso de prueba habilitado. Pagos y renovaciones todavía desactivados.</p></div>
 </aside><main className="main"><header className="topbar"><div className="breadcrumb">JARVIS / CONTROL CENTER</div><div className="user-chip"><span className="avatar">{email[0]?.toUpperCase()}</span><span>{email}</span><form action="/signout" method="post"><button className="button secondary" style={{padding:"7px 10px",fontSize:10}}>Salir</button></form></div></header>{children}</main></div>;
}
