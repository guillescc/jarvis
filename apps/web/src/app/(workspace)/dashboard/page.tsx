import Link from "next/link";
import {createClient} from "@/lib/supabase/server";

function Metric({label,value,detail,index}:{label:string;value:number|string;detail:string;index:string}){
 return <article className="lux-metric"><span className="lux-metric-index">{index}</span><span className="lux-metric-label">{label}</span><strong>{value}</strong><small>{detail}</small><i className="lux-metric-glow"/></article>;
}

export default async function DashboardPage(){
 const supabase=await createClient();
 const [{count:projects},{count:devices},{count:tasks},{data:latestTasks}]=await Promise.all([
  supabase.from("projects").select("*",{count:"exact",head:true}),
  supabase.from("devices").select("*",{count:"exact",head:true}).eq("status","online"),
  supabase.from("tasks").select("*",{count:"exact",head:true}).in("status",["queued","running","awaiting_approval"]),
  supabase.from("tasks").select("id,kind,status,created_at").order("created_at",{ascending:false}).limit(5)
 ]);
 return <div className="lux-page">
  <div className="lux-topline"><span><i className="lux-live"/> ESPACIO DE INTELIGENCIA PERSONAL</span><span>JARVIS OS <b>✳</b> BUILD 001.26</span></div>
  <section className="lux-hero">
   <div className="lux-hero-noise"/>
   <div className="lux-hero-grid"/>
   <div className="lux-hero-copy">
    <div className="lux-eyebrow"><span>01</span> TU CENTRO DE OPERACIONES</div>
    <div className="lux-kicker"><i/> INTELIGENCIA. SIN LÍMITES.</div>
    <h1>Todo tu mundo.<br/><em>Un solo sistema.</em></h1>
    <p>Una inteligencia que trabaja con tus herramientas, tus modelos y tus dispositivos. Diseñada alrededor de tu forma de crear. No al revés.</p>
    <div className="lux-hero-ctas"><Link href="/chat" className="lux-cta">Entrar a Jarvis <span>↗</span></Link><Link href="/projects" className="lux-ghost-link">Explorar workspace <span>→</span></Link></div>
    <div className="lux-proof"><span><i/> LOCAL-FIRST</span><span>PRIVACIDAD POR DISEÑO</span><span>CONTROL TOTAL</span></div>
   </div>
   <div className="lux-orb-stage" aria-label="Visualización abstracta del núcleo de Jarvis">
    <div className="lux-orb-aura"/>
    <div className="lux-orb-orbit orbit-outer"><i/><i/><i/></div>
    <div className="lux-orb-orbit orbit-mid"><i/><i/></div>
    <div className="lux-orb-orbit orbit-inner"/>
    <div className="lux-orb"><div className="lux-orb-shine"/><div className="lux-orb-continent"/><div className="lux-orb-core">J</div><div className="lux-orb-scan"/></div>
    <div className="lux-orb-cross cross-one"/><div className="lux-orb-cross cross-two"/>
    <div className="lux-orb-label orb-label-top"><span>CORE ENGINE</span><b>J/01</b></div>
    <div className="lux-orb-label orb-label-bottom"><i/> LOCAL INFERENCE <b>READY</b></div>
    <div className="lux-float-card float-card-one"><span>CAPACIDAD</span><strong>∞</strong><small>Tu infraestructura</small></div>
    <div className="lux-float-card float-card-two"><span>ARQUITECTURA</span><strong>01 <i/> ∞</strong><small>Un sistema. Muchas posibilidades.</small></div>
   </div>
   <div className="lux-hero-foot"><span>UNA NUEVA FORMA DE TRABAJAR CON IA</span><span>DESLIZA PARA EXPLORAR <b>↓</b></span></div>
  </section>
  <div className="lux-marquee" aria-label="Capacidades"><div><span>LOCAL AI</span><i>✳</i><span>TUS MODELOS</span><i>✳</i><span>TUS DISPOSITIVOS</span><i>✳</i><span>TU MEMORIA</span><i>✳</i><span>UN SOLO WORKSPACE</span><i>✳</i><span>LOCAL AI</span><i>✳</i><span>TUS MODELOS</span><i>✳</i><span>TUS DISPOSITIVOS</span><i>✳</i><span>TU MEMORIA</span><i>✳</i><span>UN SOLO WORKSPACE</span><i>✳</i></div></div>
  <section className="lux-overview">
   <div className="lux-section-head"><div><span className="lux-section-index">02 / TU ESPACIO</span><h2>Tu universo,<br/><em>bajo control.</em></h2></div><p>Todo lo que importa, en un lugar. Sin ruido. Sin cambiar de contexto.</p></div>
   <div className="lux-metrics">
    <Metric index="01" label="PROYECTOS" value={projects??0} detail="ESPACIOS DE TRABAJO"/>
    <Metric index="02" label="DISPOSITIVOS ACTIVOS" value={devices??0} detail="NODOS CONECTADOS"/>
    <Metric index="03" label="TAREAS EN CURSO" value={tasks??0} detail="EN COLA · EJECUCIÓN · REVISIÓN"/>
    <Metric index="04" label="TU ENTORNO" value="LOCAL" detail="BILLING DESACTIVADO"/>
   </div>
  </section>
  <section className="lux-workbench">
   <div className="lux-section-head"><div><span className="lux-section-index">03 / WORKBENCH</span><h2>Hecho para<br/><em>hacer que pase.</em></h2></div><span className="lux-side-note">MENOS PANTALLAS. MÁS POSIBILIDADES.</span></div>
   <div className="lux-work-grid">
    <div className="lux-activity">
     <div className="lux-card-heading"><div><span className="lux-card-index">A / REGISTRO</span><h3>Actividad reciente</h3></div><Link href="/chat">ABRIR CHAT ↗</Link></div>
     {latestTasks?.length?<div className="lux-log">{latestTasks.map((task,index)=><div className="lux-log-row" key={task.id}><span className="lux-log-count">0{index+1}</span><i className={task.status==="running"?"is-active":""}/><div><strong>{task.kind}</strong><small>{new Date(task.created_at).toLocaleString("es-AR",{dateStyle:"medium",timeStyle:"short"})}</small></div><span className="lux-log-state">{task.status.replaceAll("_"," ")}</span></div>)}</div>:<div className="lux-empty"><span className="lux-empty-icon">✳</span><div><strong>Todo empieza con una idea.</strong><p>Cuando inicies tu primera tarea, el registro de actividad aparecerá aquí.</p><Link href="/chat">Hablar con Jarvis ↗</Link></div></div>}
    </div>
    <div className="lux-architecture">
     <div className="lux-card-heading"><div><span className="lux-card-index">B / ECOSISTEMA</span><h3>Una inteligencia. Muchas capas.</h3></div></div>
     <div className="lux-stack"><div className="lux-stack-line"/><div className="lux-stack-item stack-main"><span className="lux-stack-icon">J</span><div><strong>JARVIS CORE</strong><small>Orquestación · Memoria · Planificación</small></div><b>01</b></div><div className="lux-stack-item"><span className="lux-stack-icon">⌘</span><div><strong>OPERADOR</strong><small>Visión · Control de escritorio</small></div><b>02</b></div><div className="lux-stack-item"><span className="lux-stack-icon">✳</span><div><strong>CREATIVE ENGINE</strong><small>ComfyUI · Generación local</small></div><b>03</b></div><div className="lux-stack-item"><span className="lux-stack-icon">◉</span><div><strong>TUS DISPOSITIVOS</strong><small>Tu hardware · Tu infraestructura</small></div><b>04</b></div></div>
     <div className="lux-stack-foot"><span><i/> ARQUITECTURA MODULAR</span><span>LOCAL-FIRST</span></div>
    </div>
   </div>
  </section>
  <section className="lux-launch">
   <div className="lux-section-head"><div><span className="lux-section-index">04 / ACCESO DIRECTO</span><h2>¿Qué hacemos <em>ahora?</em></h2></div><p>Tu siguiente paso está a un clic.</p></div>
   <div className="lux-launch-grid">
    <Link href="/chat" className="lux-launch-card"><span>01 / THINK</span><div className="lux-launch-icon">↗</div><strong>Iniciar conversación</strong><small>Convierte una idea en acción.</small></Link>
    <Link href="/projects" className="lux-launch-card"><span>02 / BUILD</span><div className="lux-launch-icon">⌘</div><strong>Explorar proyectos</strong><small>Todo el contexto de tu trabajo.</small></Link>
    <Link href="/devices" className="lux-launch-card"><span>03 / CONNECT</span><div className="lux-launch-icon">⌁</div><strong>Conectar dispositivos</strong><small>Tu mundo físico, conectado.</small></Link>
    <Link href="/approvals" className="lux-launch-card"><span>04 / CONTROL</span><div className="lux-launch-icon">◇</div><strong>Gestionar permisos</strong><small>Tú decides qué puede hacer Jarvis.</small></Link>
   </div>
  </section>
  <footer className="lux-footer"><Link href="/dashboard"><span className="lux-footer-mark">J</span> JARVIS</Link><span>UNA INTELIGENCIA QUE TRABAJA PARA TI.</span><span>PERSONAL INTELLIGENCE SYSTEM <b>✳</b></span></footer>
 </div>;
}
