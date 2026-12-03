"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";

const workspaceLinks=[
 ["◈","Inicio","/dashboard"],
 ["✳","Chat","/chat"],
 ["▦","Proyectos","/projects"],
 ["⌘","Equipos","/devices"],
 ["◇","Aprobaciones","/approvals"],
 ["⚙","Ajustes","/settings"],
] as const;

export function WorkspaceNav(){
 const pathname=usePathname();
 return <div>
  <div className="nav-label">JARVIS WORKSPACE</div>
  <nav className="nav" aria-label="Workspace">
   {workspaceLinks.map(([icon,label,href])=>{
    const active=pathname===href||pathname.startsWith(href+"/");
    return <Link key={href} href={href} aria-current={active?"page":undefined} className={active?"is-active":undefined}>
     <span className="nav-icon" aria-hidden="true">{icon}</span>{label}
    </Link>;
   })}
  </nav>
 </div>;
}
