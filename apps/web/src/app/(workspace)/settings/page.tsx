import Link from "next/link";
import {createClient} from "@/lib/supabase/server";

export default async function SettingsPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 return <>
  <div className="eyebrow">System / preferences</div>
  <h1>Configuración <em>del sistema.</em></h1>
  <p className="subtitle">Tu espacio de control para la cuenta, el entorno local y la experiencia de Jarvis.</p>
  <div className="cols" style={{marginTop:28}}>
   <section className="panel">
    <div className="panel-head"><h2>Cuenta</h2><span className="status">AUTENTICADA</span></div>
    <div className="agent-row"><div className="agent-icon">◎</div><div><div className="agent-name">Sesión activa</div><div className="agent-desc">{user?.email??"Cuenta Jarvis"}</div></div></div>
    <p className="item-meta">La identidad y los permisos se gestionan de forma segura mediante Supabase Auth.</p>
   </section>
   <section className="panel">
    <div className="panel-head"><h2>Entorno de ejecución</h2><span className="status">LOCAL-FIRST</span></div>
    <div className="agent-row"><div className="agent-icon">⌘</div><div><div className="agent-name">Agente de escritorio</div><div className="agent-desc">Windows · Ollama · ComfyUI</div></div></div>
    <p className="item-meta">Conecta y administra los equipos que ejecutan tus modelos y herramientas locales.</p>
    <Link href="/devices" className="button secondary" style={{marginTop:12}}>Administrar dispositivos ↗</Link>
   </section>
  </div>
  <h2 className="section-title">Preferencias del espacio</h2>
  <div className="cols">
   <section className="panel">
    <div className="panel-head"><h2>Interfaz</h2><span className="small-muted">EXPERIENCIA VISUAL</span></div>
    <div className="list">
     <div className="list-item"><div><div className="item-title">Tema Aurora</div><div className="item-meta">Oscuro · acentos cian y violeta</div></div><span className="status">ACTIVO</span></div>
     <div className="list-item"><div><div className="item-title">Movimiento cinematográfico</div><div className="item-meta">Animaciones de entrada al desplazarte</div></div><span className="status">ACTIVO</span></div>
     <div className="list-item"><div><div className="item-title">Diseño adaptable</div><div className="item-meta">Escritorio, tablet y móvil</div></div><span className="status">ACTIVO</span></div>
    </div>
   </section>
   <section className="panel">
    <div className="panel-head"><h2>Privacidad y control</h2><span className="small-muted">TU ENTORNO</span></div>
    <p className="item-meta" style={{lineHeight:1.9}}>Las tareas que requieren ejecución local se envían al agente emparejado. Las acciones sensibles permanecen sujetas al sistema de aprobaciones.</p>
    <div className="row" style={{marginTop:15}}>
     <Link href="/approvals" className="button secondary">Ver aprobaciones ↗</Link>
     <Link href="/chat" className="button">Abrir chat ↗</Link>
    </div>
   </section>
  </div>
 </>;
}
