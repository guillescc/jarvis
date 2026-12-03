import Link from "next/link";
import {createClient} from "@/lib/supabase/server";

export default async function DashboardPage(){
 const supabase=await createClient();
 const [{count:projects},{count:devices},{count:tasks},{data:latestTasks}]=await Promise.all([
  supabase.from("projects").select("*",{count:"exact",head:true}),
  supabase.from("devices").select("*",{count:"exact",head:true}).eq("status","online"),
  supabase.from("tasks").select("*",{count:"exact",head:true}).in("status",["queued","running","awaiting_approval"]),
  supabase.from("tasks").select("id,kind,status,created_at").order("created_at",{ascending:false}).limit(5)
 ]);
 return <>
  <section className="hero">
   <div className="hero-content">
    <div className="hero-kicker"><div className="eyebrow">PERSONAL INTELLIGENCE / WORKSPACE 01</div><span className="live-marker">SISTEMA LISTO</span></div>
    <h1>La inteligencia trabaja <em>contigo.</em></h1>
    <p className="subtitle">Un centro de mando para crear, desarrollar y automatizar. Tus modelos y dispositivos locales hacen el trabajo; Jarvis mantiene el contexto, coordina las tareas y te deja el control.</p>
    <div className="row" style={{marginTop:26}}>
     <Link href="/chat" className="button">Iniciar una tarea <span aria-hidden="true">↗</span></Link>
     <Link href="/devices" className="button secondary">Conectar este PC</Link>
    </div>
   </div>
   <div className="hero-visual" aria-hidden="true">
    <div className="hero-orbit orbit-two"/><div className="hero-orbit orbit-three"/><div className="hero-orbit"/>
    <div className="hero-core">J</div>
    <span className="hero-tag tag-one">DIRECTOR / 01</span>
    <span className="hero-tag tag-two">LOCAL RUNTIME</span>
   </div>
   <div className="hero-footnote">PRIVATE BETA · CONTROLLED BY YOU · LOCAL-FIRST</div>
  </section>
  <div className="grid-4">
   <div className="stat"><div className="stat-label">Proyectos</div><div className="stat-value">{projects??0}</div><div className="stat-note">ESPACIOS DE TRABAJO</div></div>
   <div className="stat"><div className="stat-label">Dispositivos online</div><div className="stat-value">{devices??0}</div><div className="stat-note">AGENTES CONECTADOS</div></div>
   <div className="stat"><div className="stat-label">Tareas activas</div><div className="stat-value">{tasks??0}</div><div className="stat-note">EN COLA / EJECUCIÓN</div></div>
   <div className="stat"><div className="stat-label">Acceso</div><div className="stat-value" style={{fontSize:30}}>BETA</div><div className="stat-note">COBROS DESACTIVADOS</div></div>
  </div>
  <div className="cols">
   <section className="panel">
    <div className="panel-head"><h2>Actividad reciente</h2><span className="small-muted">ÚLTIMAS TAREAS</span></div>
    {latestTasks?.length?<div className="list">{latestTasks.map(t=><div className="list-item" key={t.id}><div><div className="item-title">{t.kind}</div><div className="item-meta">{new Date(t.created_at).toLocaleString("es-AR")}</div></div><span className="status">{t.status}</span></div>)}</div>:<div className="empty">Todavía no hay actividad.<br/>Inicia una conversación y envía tu primera tarea a Jarvis.</div>}
   </section>
   <section className="panel">
    <div className="panel-head"><h2>Arquitectura de agentes</h2><span className="status"><i className="dot"/> LOCAL-FIRST</span></div>
    <div className="agent-row"><div className="agent-icon">◉</div><div><div className="agent-name">Director</div><div className="agent-desc">Razonamiento, planificación y memoria</div></div><span className="spacer"/><span className="small-muted">CORE</span></div>
    <div className="agent-row"><div className="agent-icon">⌖</div><div><div className="agent-name">Operador</div><div className="agent-desc">Visión y control del escritorio</div></div><span className="spacer"/><span className="small-muted">GUI</span></div>
    <div className="agent-row"><div className="agent-icon">✧</div><div><div className="agent-name">Generador</div><div className="agent-desc">Imágenes y vídeo mediante ComfyUI</div></div><span className="spacer"/><span className="small-muted">MEDIA</span></div>
   </section>
  </div>
  <h2 className="section-title">Accesos rápidos</h2>
  <div className="grid-4">
   <Link className="panel" href="/chat"><div className="agent-icon">✳</div><div className="item-title" style={{marginTop:12}}>Hablar con Jarvis</div><div className="item-meta">Crear una tarea local</div></Link>
   <Link className="panel" href="/projects"><div className="agent-icon">▦</div><div className="item-title" style={{marginTop:12}}>Crear proyecto</div><div className="item-meta">Organizar memoria y archivos</div></Link>
   <Link className="panel" href="/devices"><div className="agent-icon">⌘</div><div className="item-title" style={{marginTop:12}}>Conectar dispositivo</div><div className="item-meta">Emparejar tu PC Windows</div></Link>
   <Link className="panel" href="/approvals"><div className="agent-icon">◇</div><div className="item-title" style={{marginTop:12}}>Aprobaciones</div><div className="item-meta">Mantener el control humano</div></Link>
  </div>
 </>;
}
