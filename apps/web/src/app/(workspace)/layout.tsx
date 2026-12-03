import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
import {WorkspaceNav} from "@/components/workspace-nav";

export default async function WorkspaceLayout({children}:{children:React.ReactNode}){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 const email=user?.email??"Cuenta Jarvis";
 return <div className="shell">
  <aside className="sidebar">
   <Link href="/dashboard" className="brand"><span className="brand-mark">J</span><span><span className="brand-name">JARVIS AI</span><span className="brand-sub" style={{display:"block"}}>PERSONAL INTELLIGENCE</span></span></Link>
   <WorkspaceNav/>
   <div className="side-bottom beta-card"><strong>Beta privada</strong><p>Acceso de prueba habilitado. Pagos y renovaciones todavía desactivados.</p></div>
  </aside>
  <main className="main">
   <header className="topbar">
    <div className="breadcrumb">JARVIS / CONTROL CENTER</div>
    <div className="user-chip"><span className="avatar">{email[0]?.toUpperCase()}</span><span>{email}</span><form action="/signout" method="post"><button className="button secondary" style={{padding:"7px 10px",minHeight:32,fontSize:9}}>Salir</button></form></div>
   </header>
   {children}
  </main>
 </div>;
}
