import {cookies} from "next/headers";
import {createClient} from "@/lib/supabase/server";
import {createPairingCode} from "../actions";
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export default async function DevicesPage({searchParams}:Props){
 const params=await searchParams,supabase=await createClient(),cookieStore=await cookies();
 const {data:devices}=await supabase.from("devices").select("id,name,platform,status,last_seen_at,created_at,capabilities").order("created_at",{ascending:false});
 const code=cookieStore.get("jarvis_pair_code")?.value??null;
 return <><div className="eyebrow">Local runtime / secure pairing</div><h1>Dispositivos</h1><p className="subtitle">Conecta tu PC sin abrir puertos de entrada ni publicar Ollama o ComfyUI.</p>
 {code&&<section className="panel" style={{marginTop:20}}><div className="eyebrow">Pairing code · 10 minutos</div><h2 style={{fontFamily:"monospace",fontSize:28,letterSpacing:".2em"}}>{code}</h2><p className="small-muted">Introduce este código en el agente local. Solo puede utilizarse una vez y caduca automáticamente. No lo compartas.</p></section>}
 {params.error&&<div className="notice" style={{marginTop:15}}>No se pudo crear el código. Inténtalo de nuevo.</div>}
 <section className="panel" style={{marginTop:20}}><div className="panel-head"><h2>Emparejar una PC</h2><span className="status">OUTBOUND ONLY</span></div><p className="small-muted" style={{lineHeight:1.7}}>El agente de Windows inicia la conexión HTTPS hacia Jarvis. El servicio local queda en 127.0.0.1 y nunca se expone directamente.</p><form action={createPairingCode}><button className="button">Generar código de emparejamiento</button></form><p className="small-muted" style={{marginTop:12}}>Agente disponible en el repositorio: apps/desktop-agent. Ver README para instalación.</p></section>
 <h2 className="section-title">Tus equipos</h2>{devices?.length?<div className="list">{devices.map(d=><div className="list-item" key={d.id}><div><div className="item-title">{d.name}</div><div className="item-meta">{d.platform} · Última conexión: {d.last_seen_at?new Date(d.last_seen_at).toLocaleString("es-AR"):"Nunca"}</div><div className="item-meta">RAM: {d.capabilities?.total_ram_gb ? d.capabilities.total_ram_gb + " GB" : "sin diagnóstico"} · Ollama: {d.capabilities?.ollama ?? "—"} · ComfyUI: {d.capabilities?.comfyui ?? "—"}</div><div className="item-meta">Modelos: {Array.isArray(d.capabilities?.ollama_models) ? d.capabilities.ollama_models.join(", ") : "—"}</div></div><span className="status">{d.status}</span></div>)}</div>:<div className="empty">Todavía no hay dispositivos emparejados. Conecta tu PC para ejecutar Ollama, visión, GUI y ComfyUI.</div>}</>;
}
