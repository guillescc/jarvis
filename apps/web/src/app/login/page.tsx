import Link from "next/link";
import {signIn,signUp} from "./actions";
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export default async function LoginPage({searchParams}:Props){
 const params=await searchParams, error=typeof params.error==="string"?params.error:"", next=typeof params.next==="string"?params.next:"/dashboard";
 return <main className="auth-wrap"><section className="auth-card">
 <Link href="/" className="brand"><span className="brand-mark">J</span><span><span className="brand-name">JARVIS AI</span><span className="brand-sub" style={{display:"block"}}>PERSONAL INTELLIGENCE</span></span></Link>
 <div className="eyebrow" style={{marginTop:34}}>Secure workspace access</div><h1>Tu centro de control.</h1><p className="subtitle">Inicia sesión para conectar tus proyectos, agentes y dispositivos.</p>
 {params.check==="email"&&<div className="notice info" style={{marginTop:18}}>Cuenta creada. Revisa tu correo para confirmar el acceso si está habilitado en Supabase.</div>}
 {error&&<div className="notice" style={{marginTop:18}}>{error==="missing"?"Completa email y contraseña.":error==="signup"?"No se pudo crear la cuenta. Usa una contraseña de 10 caracteres o más.":"No se pudo iniciar sesión. Comprueba tus datos y la confirmación del correo."}</div>}
 <form action={signIn} className="form" style={{marginTop:24}}><input type="hidden" name="next" value={next}/><label>Email<input className="input" name="email" type="email" autoComplete="email" required/></label><label>Contraseña<input className="input" name="password" type="password" autoComplete="current-password" required/></label><button className="button" type="submit">Iniciar sesión →</button></form>
 <div style={{borderTop:"1px solid var(--line)",margin:"24px 0 18px"}}/><p className="small-muted" style={{marginBottom:12}}>¿Es tu primera vez? Crea una cuenta beta.</p>
 <form action={signUp} className="form"><label>Email<input className="input" name="email" type="email" required/></label><label>Contraseña (10 caracteres mínimo)<input className="input" name="password" type="password" minLength={10} required/></label><button className="button secondary" type="submit">Crear cuenta beta</button></form>
 <p className="small-muted" style={{marginTop:20}}>La capa de cobros está desactivada durante las pruebas privadas.</p>
 </section></main>;
}
