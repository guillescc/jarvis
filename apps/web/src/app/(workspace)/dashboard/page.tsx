import Link from "next/link";
import {createClient} from "@/lib/supabase/server";

function Metric({label,value,detail,accent=false}:{label:string;value:number|string;detail:string;accent?:boolean}){
 return <div className="metric-cell"><span className="metric-label">{label}</span><strong className={accent?"metric-value accent":"metric-value"}>{value}</strong><span className="metric-detail">{detail}</span></div>;
}

export default async function DashboardPage(){
 const supabase=await createClient();
 const [{count:projects},{count:devices},{count:tasks},{data:latestTasks}]=await Promise.all([
  supabase.from("projects").select("*",{count:"exact",head:true}),
  supabase.from("devices").select("*",{count:"exact",head:true}).eq("status","online"),
  supabase.from("tasks").select("*",{count:"exact",head:true}).in("status",["queued","running","awaiting_approval"]),
  supabase.from("tasks").select("id,kind,status,created_at").order("created_at",{ascending:false}).limit(5)
 ]);
 const activeDevices=devices??0;
 return <div className="command-page">
  <div className="command-meta"><span><i className="signal-dot"/> PERSONAL INTELLIGENCE SYSTEM</span><span>INSTANCE / 001 <b>·</b> PRIVATE CLOUD</span></div>
  <section className="command-hero">
   <div className="hero-copy">
    <div className="hero-index">01 <span>— OVERVIEW</span></div>
    <p className="hero-overline">YOUR SECOND BRAIN. YOUR RULES.</p>
    <h1>Think beyond<br/><em>the interface.</em></h1>
    <p className="hero-description">Un sistema. Tus modelos. Tu hardware. Jarvis conecta las piezas para que puedas concentrarte en lo que estás construyendo.</p>
    <div className="hero-actions"><Link href="/chat" className="command-primary">Abrir conversación <span>↗</span></Link><Link href="/projects" className="command-text-link">Explorar proyectos <span>→</span></Link></div>
   </div>
   <div className="core-visual" aria-label="Diagrama del núcleo de Jarvis">
    <div className="core-coordinate">J / CORE<br/>LAT 00.001 · LON 01.404</div>
    <div className="core-radar"><span className="radar-ring ring-a"/><span className="radar-ring ring-b"/><span className="radar-ring ring-c"/><span className="radar-cross cross-x"/><span className="radar-cross cross-y"/><span className="radar-sweep"/><div className="core-monogram">J<span/></div><i className="radar-node node-a"/><i className="radar-node node-b"/><i className="radar-node node-c"/></div>
    <div className="core-readout"><span>NEURAL ENGINE</span><strong>STANDBY / READY</strong><small>LOCAL INFERENCE ENABLED</small></div>
    <div className="core-caption">FIG 01. SYSTEM TOPOLOGY</div>
   </div>
   <div className="hero-bottomline"><span>DESIGNED TO STAY YOURS</span><span>NO EXTERNAL MODEL LOCK-IN</span><span>END-TO-END CONTROL <b>↗</b></span></div>
  </section>
  <section className="metrics-strip" aria-label="Resumen del sistema">
   <Metric label="PROYECTOS" value={projects??0} detail="WORKSPACES CREADOS"/>
   <Metric label="NODOS ACTIVOS" value={activeDevices} detail="DISPOSITIVOS CONECTADOS" accent/>
   <Metric label="TAREAS EN CURSO" value={tasks??0} detail="QUEUE / RUNNING / REVIEW"/>
   <Metric label="ENTORNO" value="PRIVATE" detail="BETA · BILLING OFF"/>
  </section>
  <section className="dashboard-lower">
   <div className="activity-column">
    <div className="section-heading"><div><span className="section-kicker">02 / SYSTEM LOG</span><h2>Actividad <em>reciente.</em></h2></div><Link href="/chat" className="quiet-link">VER CHAT <span>↗</span></Link></div>
    {latestTasks?.length?<div className="log-list">{latestTasks.map((task,index)=><div className="log-entry" key={task.id}><span className="log-index">0{index+1}</span><span className="log-mark"/><div className="log-copy"><strong>{task.kind}</strong><small>{new Date(task.created_at).toLocaleString("es-AR",{dateStyle:"medium",timeStyle:"short"})}</small></div><span className={"log-status "+(task.status==="running"?"is-running":"")}>{task.status.replaceAll("_"," ")}</span></div>)}</div>:<div className="log-empty"><span className="empty-glyph">⌁</span><div><strong>El registro está en silencio.</strong><p>Tu primera tarea aparecerá aquí. Inicia una conversación para poner el sistema en marcha.</p><Link href="/chat">Iniciar primera tarea ↗</Link></div></div>}
   </div>
   <aside className="architecture-column">
    <div className="section-heading"><div><span className="section-kicker">03 / AGENT NETWORK</span><h2>La <em>arquitectura.</em></h2></div></div>
    <div className="network-map"><div className="network-spine"/><div className="network-node main-node"><span className="node-symbol">J</span><div><strong>DIRECTOR</strong><small>Orquestación · Memoria · Planificación</small></div><b>CORE</b></div><div className="network-node"><span className="node-symbol">⌖</span><div><strong>OPERADOR</strong><small>Visión · Control de escritorio</small></div><b>GUI</b></div><div className="network-node"><span className="node-symbol">✳</span><div><strong>GENERADOR</strong><small>Imagen · Vídeo · ComfyUI</small></div><b>MEDIA</b></div></div>
    <div className="network-foot"><span><i className="signal-dot"/> ROUTING READY</span><span>OLLAMA / COMFYUI</span></div>
   </aside>
  </section>
  <section className="launch-section"><div className="launch-title"><span className="section-kicker">04 / QUICK ACCESS</span><h2>¿Qué ponemos <em>en marcha?</em></h2></div><div className="launch-grid"><Link href="/chat" className="launch-item"><span className="launch-number">01</span><strong>Conversar</strong><small>Dar una instrucción al Director</small><span className="launch-arrow">↗</span></Link><Link href="/projects" className="launch-item"><span className="launch-number">02</span><strong>Crear proyecto</strong><small>Un espacio con contexto propio</small><span className="launch-arrow">↗</span></Link><Link href="/devices" className="launch-item"><span className="launch-number">03</span><strong>Conectar hardware</strong><small>Emparejar tu equipo local</small><span className="launch-arrow">↗</span></Link><Link href="/approvals" className="launch-item"><span className="launch-number">04</span><strong>Revisar permisos</strong><small>Control humano en cada acción</small><span className="launch-arrow">↗</span></Link></div></section>
  <footer className="command-footer"><span>JARVIS / PERSONAL INTELLIGENCE</span><span>BUILT FOR YOUR OWN COMPUTE <b>✳</b></span><span>END OF OVERVIEW — 001</span></footer>
 </div>;
}
