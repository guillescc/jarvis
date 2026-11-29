"use server";
import {randomInt,createHash} from "node:crypto";
import {cookies} from "next/headers";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
async function requireUser(){
 const supabase=await createClient(); const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user) redirect("/login"); return {supabase,user};
}
export async function createProject(formData:FormData){
 const {supabase,user}=await requireUser();
 const name=String(formData.get("name")||"").trim().slice(0,80), description=String(formData.get("description")||"").trim().slice(0,500);
 if(!name) redirect("/projects?error=name");
 const {error}=await supabase.from("projects").insert({owner_id:user.id,name,description});
 if(error) redirect("/projects?error=create"); revalidatePath("/projects"); redirect("/projects");
}
export async function startConversation(){
 const {supabase,user}=await requireUser();
 const {data,error}=await supabase.from("conversations").insert({owner_id:user.id,title:"Nueva conversación"}).select("id").single();
 if(error||!data) redirect("/chat?error=create"); redirect("/chat?id="+data.id);
}
export async function sendMessage(formData:FormData){
 const {supabase,user}=await requireUser();
 const conversationId=String(formData.get("conversation_id")||""), content=String(formData.get("content")||"").trim().slice(0,12000);
 if(!conversationId||!content) redirect("/chat?error=empty");
 const {data:conversation}=await supabase.from("conversations").select("id,project_id").eq("id",conversationId).eq("owner_id",user.id).maybeSingle();
 if(!conversation) redirect("/chat?error=conversation");
 const {error:messageError}=await supabase.from("messages").insert({owner_id:user.id,conversation_id:conversationId,role:"user",content});
 if(messageError) redirect("/chat?error=message");
 const {data:device}=await supabase.from("devices").select("id").eq("owner_id",user.id).eq("status","online").limit(1).maybeSingle();
 const {error:taskError}=await supabase.from("tasks").insert({owner_id:user.id,conversation_id:conversationId,project_id:conversation.project_id,device_id:device?.id??null,kind:"ollama.chat",payload:{content},status:"queued",requires_approval:false});
 if(taskError) redirect("/chat?error=task");
 await supabase.from("conversations").update({updated_at:new Date().toISOString()}).eq("id",conversationId).eq("owner_id",user.id);
 revalidatePath("/chat"); redirect("/chat?id="+conversationId);
}
export async function createPairingCode(){
 const {supabase,user}=await requireUser(); const code=String(randomInt(10_000_000,99_999_999));
 const codeHash=createHash("sha256").update(code).digest("hex");
 const {error}=await supabase.from("pairing_codes").insert({owner_id:user.id,code_hash:codeHash,expires_at:new Date(Date.now()+10*60*1000).toISOString()});
 if(error) redirect("/devices?error=pair");
 const cookieStore=await cookies();
 cookieStore.set("jarvis_pair_code",code,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/devices",maxAge:600});
 redirect("/devices");
}
export async function resolveApproval(formData:FormData){
 const {supabase}=await requireUser();
 const approvalId=String(formData.get("approval_id")||""), decision=String(formData.get("decision")||"");
 if(!approvalId||!["approved","rejected"].includes(decision)) redirect("/approvals");
 const {error}=await supabase.rpc("resolve_approval",{p_approval_id:approvalId,p_decision:decision});
 if(error) redirect("/approvals?error=resolve");
 revalidatePath("/approvals"); revalidatePath("/dashboard");
}

export async function revokeDevice(formData:FormData){
 const {supabase}=await requireUser();
 const deviceId=String(formData.get("device_id")||"");
 if(!/^[0-9a-f-]{36}$/i.test(deviceId)) redirect("/devices?error=revoke");
 const {error}=await supabase.functions.invoke("revoke-device",{body:{device_id:deviceId}});
 if(error) redirect("/devices?error=revoke");
 revalidatePath("/devices");
 redirect("/devices");
}
