import {createClient} from "@/lib/supabase/server";
import {resolveApproval} from "../actions";
export default async function ApprovalsPage(){
 const supabase=await createClient();
 const {data:approvals}=await supabase.from("approvals").select("id,action_type,summary,status,requested_at").eq("status","pending").order("requested_at",{ascending:true});
 return <><div className="eyebrow">Safety / human in the loop</div><h1>Aprobaciones</h1><p className="subtitle">Jarvis se detiene ante acciones sensibles. Tú decides si continúa.</p>
 <section className="panel" style={{marginTop:22}}>{approvals?.length?approvals.map(a=><div className="list-item" key={a.id}><div style={{maxWidth:600}}><div className="item-title">{a.action_type}</div><div className="item-meta">{a.summary}</div><div className="item-meta">{new Date(a.requested_at).toLocaleString("es-AR")}</div></div><div className="row"><form action={resolveApproval}><input type="hidden" name="approval_id" value={a.id}/><input type="hidden" name="decision" value="approved"/><button className="button">Aprobar</button></form><form action={resolveApproval}><input type="hidden" name="approval_id" value={a.id}/><input type="hidden" name="decision" value="rejected"/><button className="button danger">Rechazar</button></form></div></div>):<div className="empty">No hay acciones esperando aprobación.</div>}</section></>;
}
