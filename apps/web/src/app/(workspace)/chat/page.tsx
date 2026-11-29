import {createClient} from "@/lib/supabase/server";
import {sendMessage,startConversation} from "../actions";
import {ChatRefresh} from "@/components/chat-refresh";
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export default async function ChatPage({searchParams}:Props){
 const params=await searchParams,supabase=await createClient();
 const {data:conversations}=await supabase.from("conversations").select("id,title,updated_at").order("updated_at",{ascending:false}).limit(15);
 const selectedId=typeof params.id==="string"?params.id:conversations?.[0]?.id;
 const {data:conversation}=selectedId?await supabase.from("conversations").select("id,title").eq("id",selectedId).maybeSingle():{data:null};
 const {data:messages}=selectedId?await supabase.from("messages").select("id,role,content,created_at").eq("conversation_id",selectedId).order("created_at",{ascending:true}).limit(100):{data:[]};
 const {data:tasks}=selectedId?await supabase.from("tasks").select("id,status,result,error").eq("conversation_id",selectedId).order("created_at",{ascending:false}).limit(5):{data:[]};
 return <>
 <ChatRefresh enabled={Boolean(tasks?.some(t => t.status === "queued" || t.status === "running"))}/>
 <div className="eyebrow">Director / conversation</div><div className="row" style={{justifyContent:"space-between",marginBottom:20}}><div><h1>Chat con Jarvis</h1><p className="subtitle">Una sola interfaz para el Director, el Operador y el Generador.</p></div><form action={startConversation}><button className="button secondary">＋ Nueva conversación</button></form></div>
 {params.error&&<div className="notice">No se pudo completar la operación. Comprueba la conexión e inténtalo de nuevo.</div>}
 {!conversation?<section className="panel"><div className="empty">Crea una conversación para empezar a trabajar con tus modelos locales.</div></section>:<>
 <section className="panel" style={{minHeight:300}}><div className="panel-head"><h2>{conversation.title}</h2><span className="status"><i className="dot"/> TASK QUEUE</span></div>
 {messages?.length?messages.map(m=><div className={"message "+(m.role==="user"?"user":"")} key={m.id}><div className="message-role">{m.role}</div><div className="message-body">{m.content}</div></div>):<div className="empty">Soy Jarvis. Describe qué quieres conseguir; enviaré tu mensaje al agente local cuando tu PC esté emparejada.</div>}
 {tasks?.map(t=><div className="message" key={t.id}><div className="message-role">ESTADO DE TAREA · {t.status}</div><div className="message-body">{t.error||(t.result?JSON.stringify(t.result,null,2):"Esperando al agente local...")}</div></div>)}</section>
 <form action={sendMessage} className="panel form" style={{marginTop:14}}><input type="hidden" name="conversation_id" value={conversation.id}/><label>Tu instrucción<textarea className="textarea" name="content" placeholder="Ej.: Analiza este proyecto y propón un plan de trabajo..." required maxLength={12000}/></label><div className="row" style={{justifyContent:"space-between"}}><span className="small-muted">La inferencia se procesa en tu PC mediante Ollama.</span><button className="button" type="submit">Enviar a Jarvis →</button></div></form>
 </>}
 <h2 className="section-title">Conversaciones recientes</h2>{conversations?.length?<div className="list">{conversations.map(c=><a className="list-item" href={"/chat?id="+c.id} key={c.id}><div><div className="item-title">{c.title}</div><div className="item-meta">{new Date(c.updated_at).toLocaleString("es-AR")}</div></div><span className="small-muted">Abrir →</span></a>)}</div>:null}
 </>;
}
