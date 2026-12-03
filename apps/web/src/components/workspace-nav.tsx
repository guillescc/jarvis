"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";

const workspaceLinks=[
 ["◈","Dashboard","/dashboard"],
 ["✳","Chat","/chat"],
 ["▦","Proyectos","/projects"],
 ["⌘","Dispositivos","/devices"],
 ["◇","Aprobaciones","/approvals"],
] as const;

export function WorkspaceNav(){
 const pathname=usePathname();
 return <>
  <div>
   <div className="nav-label">WORKSPACE</div>
   <nav className="nav" aria-label="Workspace">
    {workspaceLinks.map(([icon,label,href])=>{
     const active=pathname===href||pathname.startsWith(href+"/");
     return <Link key={href} href={href} aria-current={active?"page":undefined} className={active?"is-active":undefined}>
      <span className="nav-icon" aria-hidden="true">{icon}</span>{label}
     </Link>;
    })}
   </nav>
  </div>
  <div>
   <div className="nav-label">SYSTEM</div>
   <nav className="nav" aria-label="System">
    <Link href="/devices"><span className="nav-icon" aria-hidden="true">⌁</span>Agente local</Link>
    <Link href="/dashboard"><span className="nav-icon" aria-hidden="true">⚙</span>Configuración</Link>
   </nav>
  </div>
 </>;
}
