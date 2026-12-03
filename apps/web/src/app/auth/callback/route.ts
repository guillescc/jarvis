import {NextResponse,type NextRequest} from "next/server";
import {createClient} from "@/lib/supabase/server";

export async function GET(request:NextRequest){
 const url=request.nextUrl;
 const code=url.searchParams.get("code");
 const rawNext=url.searchParams.get("next")||"/dashboard";
 const next=rawNext.startsWith("/")&&!rawNext.startsWith("//")?rawNext:"/dashboard";
 const destination=new URL(next,request.url);
 if(destination.origin!==url.origin) destination.pathname="/dashboard";

 if(!code){
  return NextResponse.redirect(new URL("/login?error=google",request.url));
 }

 const supabase=await createClient();
 const {error}=await supabase.auth.exchangeCodeForSession(code);
 if(error){
  return NextResponse.redirect(new URL("/login?error=google",request.url));
 }

 return NextResponse.redirect(destination);
}
