import Link from "next/link";
import {signIn,signInWithGoogle,signUp} from "./actions";

type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function LoginPage({searchParams}:Props){
 const params=await searchParams;
 const error=typeof params.error==="string"?params.error:"";
 const next=typeof params.next==="string"?params.next:"/dashboard";
 const errorText=error==="missing"?"Completa tu email y contraseña.":error==="signup"?"No se pudo crear la cuenta. Usa una contraseña de 10 caracteres o más.":error==="google"?"No se pudo iniciar el acceso con Google. Revisa que el proveedor esté activado en Supabase.":error==="confirm"?"El enlace de confirmación no es válido o ha caducado.":"No se pudo iniciar sesión. Comprueba tus datos y la confirmación del correo.";
 return <main className="auth-stage">
  <section className="auth-story">
   <Link href="/login" className="brand"><span className="brand-mark">J</span><span><span className="brand-name">JARVIS AI</span><span className="brand-sub" style={{display:"block"}}>PERSONAL INTELLIGENCE</span></span></Link>
   <div className="auth-story-copy">
    <div className="eyebrow">PRIVATE BETA / PERSONAL OPERATING SYSTEM</div>
    <h1>Piensa más lejos. <em>Haz que ocurra.</em></h1>
    <p>Una sola interfaz para tus ideas, tus herramientas y tus agentes locales. Jarvis organiza el trabajo; tú conservas el control de cada acción importante.</p>
   </div>
   <div className="auth-story-orbit" aria-hidden="true"/>
   <footer className="auth-story-footer"><span>LOCAL-FIRST BY DESIGN</span><span>BUILT AROUND YOUR WORKFLOW</span></footer>
  </section>
  <section className="auth-panel">
   <Link href="/login" className="brand"><span className="brand-mark">J</span><span><span className="brand-name">JARVIS AI</span><span className="brand-sub" style={{display:"block"}}>SECURE ACCESS</span></span></Link>
   <div className="eyebrow" style={{marginTop:42}}>ACCOUNT / SIGN IN</div>
   <h2>Entra a tu espacio.</h2>
   <p className="auth-intro">Accede a tus proyectos, conversaciones y dispositivos conectados.</p>
   {params.check==="email"&&<div className="notice info">Cuenta creada. Revisa tu correo para confirmar el acceso.</div>}
   {error&&<div className="notice">{errorText}</div>}
   <form action={signInWithGoogle}>
    <input type="hidden" name="next" value={next}/>
    <button className="button google-button" type="submit"><span className="google-g" aria-hidden="true">G</span>Continuar con Google</button>
   </form>
   <div className="auth-separator">O CON TU EMAIL</div>
   <form action={signIn} className="form">
    <input type="hidden" name="next" value={next}/>
    <label>Email<input className="input" name="email" type="email" autoComplete="email" placeholder="nombre@correo.com" required/></label>
    <label>Contraseña<input className="input" name="password" type="password" autoComplete="current-password" placeholder="Tu contraseña" required/></label>
    <button className="button" type="submit">Iniciar sesión <span aria-hidden="true">↗</span></button>
   </form>
   <div className="auth-divider"/>
   <div className="small-muted" style={{marginBottom:12}}>¿Todavía no tienes una cuenta?</div>
   <form action={signUp} className="form">
    <label>Email<input className="input" name="email" type="email" autoComplete="email" placeholder="nombre@correo.com" required/></label>
    <label>Crear contraseña <span className="small-muted">10 caracteres mínimo</span><input className="input" name="password" type="password" autoComplete="new-password" minLength={10} placeholder="Al menos 10 caracteres" required/></label>
    <button className="button secondary" type="submit">Crear cuenta beta</button>
   </form>
   <p className="auth-foot">La beta privada no requiere tarjeta. Los pagos permanecen desactivados durante las pruebas.</p>
  </section>
 </main>;
}
