"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function signIn(formData:FormData){
 const email=String(formData.get("email")||"").trim(),password=String(formData.get("password")||"");
 const next=String(formData.get("next")||"/dashboard");
 if(!email||!password) redirect("/login?error=missing");
 const supabase=await createClient();
 const {error}=await supabase.auth.signInWithPassword({email,password});
 if(error) redirect("/login?error=auth");
 redirect(next.startsWith("/")&&!next.startsWith("//")?next:"/dashboard");
}
export async function signUp(formData:FormData){
 const email=String(formData.get("email")||"").trim(),password=String(formData.get("password")||"");
 if(!email||password.length<10) redirect("/login?error=signup");
 const supabase=await createClient();
 const {error}=await supabase.auth.signUp({email,password});
 if(error) redirect("/login?error=signup");
 redirect("/login?check=email");
}
