import {createClient} from "@/lib/supabase/server";
import {createProject} from "../actions";
export default async function ProjectsPage(){
 const supabase=await createClient();
 const {data:projects}=await supabase.from("projects").select("id,name,description,status,created_at").order("created_at",{ascending:false});
 return <><div className="eyebrow">Workspace / organization</div><h1>Proyectos</h1><p className="subtitle">Cada proyecto mantiene su contexto, archivos y tareas separados.</p>
 <section className="panel" style={{marginTop:22}}><div className="panel-head"><h2>Nuevo proyecto</h2><span className="small-muted">Espacio aislado</span></div><form action={createProject} className="form"><label>Nombre<input className="input" name="name" placeholder="Mi proyecto" maxLength={80} required/></label><label>Descripción<textarea className="textarea" name="description" placeholder="Objetivo y contexto del proyecto" maxLength={500}/></label><div><button className="button">Crear proyecto</button></div></form></section>
 <h2 className="section-title">Tus proyectos</h2>{projects?.length?<div className="list">{projects.map(p=><div className="list-item" key={p.id}><div><div className="item-title">{p.name}</div><div className="item-meta">{p.description||"Sin descripción"} · {new Date(p.created_at).toLocaleDateString("es-AR")}</div></div><span className="status">{p.status}</span></div>)}</div>:<div className="empty">Todavía no creaste proyectos.</div>}</>;
}
