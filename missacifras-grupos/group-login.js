const GroupLogin=(()=>{
 const mobile=typeof GROUP_HOST!=='undefined'
 const service=mobile?GROUP_HOST:'https://missacifras-grupos.tuftedhoney16.chatgpt.site'
 const entry='https://morisoft1.github.io/missacifras-login/'
 const session=()=>localStorage.mcGoogleSession||''
 const get=id=>document.getElementById(id)
 let config,check,pending,locked=mobile,attempt=0
 function gate(code='',checking=false){
  Groups.stop()
  if(mobile){
   if(/^[A-Z2-9]{10}$/.test(code))localStorage.mcInvite=code
   get('profileButton')?.remove()
   locked=true
   document.body.classList.add('loginLocked')
   show(`<section id="appLogin"><div class="loginBrand">${document.querySelector('aside b')?.innerHTML||'MissaCifras'}</div>
    <div class="loginScene" aria-hidden="true"><svg viewBox="0 0 420 270" xmlns="http://www.w3.org/2000/svg">
<defs>
<radialGradient id="dusk"><stop stop-color="#ffc779" stop-opacity=".8"/><stop offset=".54" stop-color="#4181a1" stop-opacity=".6"/><stop offset="1" stop-color="#124463" stop-opacity="0"/></radialGradient>
<linearGradient id="sunrise" x2="0" y2="1"><stop stop-color="#fff3bf"/><stop offset="1" stop-color="#ed9a49"/></linearGradient>
<path id="pine" d="M0 0Q-13 2 0-64Q13 2 0 0V9H-2Z"/>
<path id="star" d="M0-6 1-1 5 0 1 1 0 6-1 1-5 0-1-1Z"/>
<path id="staff" d="M-8 88C99 13 152 172 252 113S390 40 437 64"/>
</defs>
<ellipse fill="url(#dusk)" cx="208" cy="164" rx="240" ry="174"/>
<circle cx="188" cy="152" r="78" fill="url(#sunrise)"/>
<g fill="#ffe79e"><use href="#star" x="116" y="38"/><use href="#star" x="324" y="34"/><use href="#star" x="373" y="128"/><use href="#star" x="78" y="142"/><circle cx="176" cy="24" r="1.4"/><circle cx="293" cy="57" r="1.6"/><circle cx="49" cy="31" r="1.3"/></g>
<g fill="none" stroke="#ffd885" opacity=".4"><use href="#staff"/><use href="#staff" y="6"/><use href="#staff" y="12"/><use href="#staff" y="18"/><use href="#staff" y="24"/></g>
<g fill="#ffda83"><path d="M49 99V68L72 61V89c0 7-15 11-15 4 0-4 5-7 12-7V70L52 75v21c0 8-15 12-15 5 0-4 6-7 12-6Z"/><path d="M343 99V66q21 10 11 23 2-9-8-11v20c0 9-16 12-16 6q0-6 13-7Z"/></g>
<path fill="#416f83" d="M0 159Q60 129 140 184T297 167Q365 128 420 146V270H0"/>
<path fill="#23506d" d="M0 176Q70 151 168 207T420 161V270H0"/>
<g fill="#133750"><use href="#pine" x="104" y="208"/><use href="#pine" x="90" y="224"/><use href="#pine" x="302" y="206"/><use href="#pine" x="319" y="220"/></g>
<path fill="#12324d" d="M127 213V162L164 122H236L277 165V218Z"/>
<path fill="#f6d696" d="M193 213V164L234 129 273 164V218Z"/>
<path fill="#234561" d="M216 157V99H252V158Z"/>
<path fill="#ffdfa0" d="M227 161V99H252V158Z"/>
<path fill="#102c47" d="M209 101 234 53 259 101ZM184 166 239 123 284 166H272L239 133 196 166ZM233 130V114a6 6 0 0 1 12 0V130ZM226 218V187a13 13 0 0 1 26 0V218Z"/>
<path stroke="#ffe092" stroke-width="3" d="M234 61V32M224 42H244"/>
<circle cx="239" cy="157" r="8" fill="#21415a"/><circle cx="239" cy="157" r="5" fill="#f6ab55"/>
<path fill="#f7bc6e" d="M138 190v-14a4 4 0 0 1 8 0v14Zm20 0v-14a4 4 0 0 1 8 0v14Zm20 0v-14a4 4 0 0 1 8 0v14Z"/>
<path fill="#0b2944" d="M0 178C69 247 181 191 271 205S367 184 420 174V270H0"/>
<path fill="#eeb779" d="M235 204Q187 215 215 225T170 260H248Q279 236 237 223T245 204"/>
</svg>
</div>
    <div class="welcome"><h1>Bem-vindo!</h1><p>Entre para acessar suas músicas,<br>cifras e repertórios.</p>
    <div id="groupNotice" role="status"></div><div id="googlePanel" aria-live="polite"></div>
    <button id="retryLogin" hidden>Tentar novamente</button>
    <small class="deviceNote">Sua biblioteca fica salva neste aparelho.</small></div></section>`)

   get('retryLogin').onclick=()=>{delete localStorage.mcPendingLogin;boot()}
   if(checking)get('groupNotice').textContent='Verificando sua conta…'
   else mount('')
   return
  }
  const root=get('groupSpace')
  root.onclick=null;root.onsubmit=null
  root.innerHTML='<section class="gcard signIn"><h2>'+ (mobile?'Entrar no MissaCifras':'Entre para acessar os grupos')+'</h2><p>'+(mobile?'Sua biblioteca fica neste aparelho.':code?'Ao entrar, seu pedido será enviado com seu nome para aprovação do coordenador ou administrador.':'Entre com sua conta Google para acessar seus grupos ou informar um código de convite.')+'</p><div id="groupNotice" role="status"></div><div id="googlePanel"></div><button id="retryLogin" hidden>Tentar novamente</button></section>'
  if(!checking&&/^[A-Z2-9]{10}$/.test(code)&&/Android/i.test(navigator.userAgent)){
   const open=document.createElement('a')
   open.textContent='Abrir no MissaCifras'
   open.href='intent://invite/'+code+'#Intent;scheme=missacifras;package=br.app.missacifras.teste;end'
   open.className='openApp'
   get('googlePanel').before(open)
  }
  get('retryLogin').onclick=()=>boot(code)
  if(checking)get('groupNotice').textContent='Verificando sessão…'
  else mount(code)
 }
 function enter(code){
  if(!mobile)return Groups.home(code)
  locked=false
  document.body.classList.remove('loginLocked')
  go(0)
  window.Profile?.mount()
  if(/^[A-Z2-9]{10}$/.test(localStorage.mcInvite)){
   pending=null
   incoming('https://morisoft1.github.io/missacifras-grupos/#'+localStorage.mcInvite)
  }
  window.CloudCopy?.init()
  const resume=pending;pending=null;resume?.()
 }
 function remember(result){
  if(result.profile){
   localStorage.mcProfile=JSON.stringify(result.profile)
   if(!localStorage.mcGoogleName&&result.profile.name)localStorage.mcGoogleName=result.profile.name
  }
  localStorage.mcLoginUntil=String(Date.now()+result.expires-result.now)
  localStorage.mcGoogleGroups=JSON.stringify(Object.fromEntries(result.rooms.map(r=>[r.code,{title:r.title,role:r.role}])))
 }
 async function boot(code=''){
  const id=++attempt,key=session()
  if(!key){
   if(mobile){
    let work
    try{work=JSON.parse(localStorage.mcPendingLogin)}catch{}
    if(work?.direct&&work.expires>Date.now()&&/^g\.[a-f0-9]{64}$/.test(work.key)&&/^[0-9a-f-]{36}$/.test(work.ticket)){
     gate('',true);get('groupNotice').textContent=''
     const panel=get('googlePanel')
     waitingForReturn(panel,work)
     if(work.code)return returnFromGoogle(work.ticket,work.code)
     return
    }
    delete localStorage.mcPendingLogin
   }
   return gate(code)
  }
  gate(code,true)
  try{
   const result=await api('googleStatus',{},key)
   if(id!==attempt||key!==session())return
   if(!result.ok)return timeout(code)
   remember(result)
  }catch(e){
   if(id!==attempt||key!==session())return
   if(e.status===401)return timeout(code)
   if(!mobile||!(Number(localStorage.mcLoginUntil)>Date.now())){
    get('retryLogin').hidden=false;get('groupNotice').textContent='Conecte-se à internet para confirmar a sessão.'
    return
   }
  }
  enter(code)
 }
 async function api(action,data={},key=''){
  const headers={'Content-Type':'application/json'}
  if(key)headers.Authorization='Bearer '+key
  const res=await fetch(service+'/api/groups',{method:'POST',signal:AbortSignal.timeout(12000),credentials:'omit',redirect:'error',cache:'no-store',headers,body:JSON.stringify({action,...data})})
  const response=await res.json()
  if(!res.ok)throw Object.assign(Error(response.error||'Não foi possível confirmar a conta.'),{status:res.status})
  return response
 }
 function clear(){
  clearTimeout(check)
  delete localStorage.mcPendingLogin
  delete localStorage.mcGoogleSession
  delete localStorage.mcGoogleGroups
  delete localStorage.mcProfile
  delete localStorage.mcGoogleName
  delete localStorage.mcLoginUntil
 }
 function timeout(code){
  window.CloudCopy?.stop()
  clear()
  gate(code)
  get('groupNotice').textContent='A sessão Google terminou. Entre novamente para recuperar seus grupos.'
 }
 async function logout(){
  if(!confirm('Sair da conta Google neste aparelho? A biblioteca permanece no aparelho e o backup automático será interrompido.'))return
  try{await api('googleLogout',{},session())}
  catch{alert('Não foi possível encerrar a sessão no servidor. Tente novamente com internet.');return}
  window.CloudCopy?.stop();clear();pending=null;delete localStorage.mcInvite;gate()
 }
 async function finish(key,el,code,expires,name){
  if(!el.isConnected)return
  if(Date.now()>expires){delete localStorage.mcPendingLogin;get('retryLogin').hidden=false;el.textContent='Pedido expirado. Inicie outro login.';return}
  try{
   const result=await api('googleStatus',{},key)
   if(!el.isConnected)return
   if(result.waiting){check=setTimeout(()=>finish(key,el,code,expires,name),2400);return}
   clear()
   if(name)localStorage.mcGoogleName=name
   localStorage.mcGoogleSession=key
   remember(result)
   enter(code)
  }catch(err){
   if(!el.isConnected)return
   if(mobile&&Date.now()<expires&&err.status!==401){
    get('groupNotice').textContent='Aguardando conexão para confirmar o login…'
    check=setTimeout(()=>finish(key,el,code,expires),3000);return
   }
   get('retryLogin').hidden=false;el.textContent=err.message
  }
 }
 async function button(el,ticket,pin,onSuccess,device){
  if(!window.google?.accounts?.id){
   await new Promise((resolve,reject)=>{
    const tag=document.createElement('script')
    tag.src='https://accounts.google.com/gsi/client'
    tag.onload=resolve;tag.onerror=()=>reject(Error('Não consegui abrir o Google. Confira sua conexão.'))
    document.head.append(tag)
   })
  }
  if(!el.isConnected)return
  const area=document.createElement('div'),msg=document.createElement('p')
  el.append(area,msg)
  google.accounts.id.initialize({client_id:config.clientId,nonce:ticket,auto_select:false,ux_mode:'popup',callback:async result=>{
   if(!el.isConnected)return
   try{
    msg.textContent='Conferindo sua conta…'
    if(device){
     const {code}=await api('googleAuthorize',{ticket,token:result.credential})
     await api('googleRedeem',{ticket,code},device)
    }else await api('googleComplete',{ticket,pin,token:result.credential})
    if(el.isConnected){
     let name=''
     try{
      const payload=result.credential.split('.')[1].replaceAll('-','+').replaceAll('_','/')
      const profile=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload),c=>c.charCodeAt(0))))
      name=String(profile.name||profile.given_name||'').trim().slice(0,80)
     }catch{}
     onSuccess(name)
    }
   }catch(err){msg.textContent=err.message;if(get('retryLogin'))get('retryLogin').hidden=false}
  }})
  google.accounts.id.renderButton(area,{theme:'outline',size:'large',locale:'pt_BR',text:'signin_with'})
 }
 function waitingForReturn(el,work){
  el.textContent='Confirme sua conta no Google. Se o app não abrir sozinho, toque em Voltar ao MissaCifras na tela de confirmação.'
  const retry=get('retryLogin')
  retry.hidden=false;retry.textContent='Reiniciar login'
  if(window.Android?.nativeGoogleAvailable?.()){
   const alt=document.createElement('button')
   alt.textContent='Usar o seletor do Android'
   alt.onclick=()=>{delete localStorage.mcPendingLogin;start(el,'',false)}
   el.append(alt)
  }
 }
 let returning=false
 async function returnFromGoogle(ticket,code,invite=''){
  if(!mobile||!locked||returning||!/^([a-f0-9-]{72})$/.test(code))return
  const work=JSON.parse(localStorage.mcPendingLogin||'null'),el=get('googlePanel')
  if(!el||!work?.direct||work.ticket!==ticket)return
  if(work.expires<=Date.now()){el.textContent='A confirmação expirou. Reinicie o login.';return}
  returning=true
  get('retryLogin').hidden=true
  if(/^[A-Z2-9]{10}$/.test(invite))work.invite=invite
  work.code=code;localStorage.mcPendingLogin=JSON.stringify(work)
  el.textContent='Confirmando sua conta…'
  try{
   try{await api('googleRedeem',{ticket,code},work.key)}
   catch(error){
    const status=await api('googleStatus',{},work.key)
    if(!status.ok)throw error
   }
   if(!localStorage.mcInvite&&/^[A-Z2-9]{10}$/.test(work.invite))localStorage.mcInvite=work.invite
   await finish(work.key,el,'',work.expires)
  }catch{
   if(el.isConnected){
    el.textContent='Não foi possível concluir o login. Confira a conexão.'
    const retry=document.createElement('button')
    retry.textContent='Tentar confirmar novamente'
    retry.onclick=()=>returnFromGoogle(ticket,code)
    el.append(retry);get('retryLogin').hidden=false
   }
  }finally{returning=false}
 }
 let nativePending
 async function nativeResult(ticket,token,reason){
  const work=nativePending
  if(!work||ticket!==work.ticket||!work.el.isConnected)return
  nativePending=null
  const {el,pin,key,expires}=work
  if(token){
   try{
    el.textContent='Confirmando sua conta…'
    await api('googleComplete',{ticket,pin,token})
    return finish(key,el,'',expires)
   }catch(error){reason=error.status?'verify':'network'}
  }
  if(!el.isConnected)return
  const messages={
   closed:'O Android não entregou a confirmação da conta.',
   interrupted:'O Android interrompeu o login. Tente novamente.',
   none:'Nenhuma conta disponível. Confira a conta Google nas configurações do celular.',
   provider:'O serviço de contas do Android não respondeu. Verifique o Google Play Services.',
   start:'O Android não conseguiu abrir o seletor de contas.',
   library:'O componente de login não carregou neste aparelho.',
   response:'O Google não devolveu uma credencial compatível.',
   verify:'O servidor não conseguiu confirmar a conta Google.',
   network:'Falha de conexão ao confirmar a conta. Confira a internet.'
  }
  el.textContent=(messages[reason]||messages.provider)+' ('+(reason||'provider')+')'
  {
   const alt=document.createElement('button')
   alt.textContent='Entrar pelo Google sem código'
   alt.onclick=()=>start(el,'',true)
   el.append(alt)
  }
  get('retryLogin').hidden=false
 }
 async function start(el,code,browser=true){
  el.textContent='Preparando acesso…'
  try{
   const key='g.'+Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
   if(mobile&&browser){
    get('retryLogin').hidden=true
    const {ticket}=await api('googleAppStart',{},key)
    if(!el.isConnected)return
    const work={key,ticket,expires:Date.now()+300000,direct:true}
    localStorage.mcPendingLogin=JSON.stringify(work)
    waitingForReturn(el,work)
    Android.external(entry+'?v=18#app='+ticket)
    return
   }
   const {ticket,pin}=await api(mobile?'googleStart':'googleAppStart',{},key)
   if(!el.isConnected)return
   const expires=Date.now()+300000
   el.innerHTML='<p>O login não envia sua biblioteca.</p>'
   if(mobile){
    if(!browser&&window.Android?.nativeGoogleAvailable?.()){
     nativePending={key,ticket,pin,expires,el}
     el.textContent='Selecione sua conta Google no Android.'
     get('retryLogin').hidden=true
     Android.signInGoogle(ticket)
     return
    }
    return start(el,code,true)
   }else await button(el,ticket,pin,name=>finish(key,el,code,expires,name),key)
  }catch(err){if(el.isConnected){get('retryLogin').hidden=false;el.textContent=err.message}}
 }
 async function mount(code){
  const el=get('googlePanel')
  if(!el)return
  clearTimeout(check)
  if(session()){
   el.innerHTML='<small>Conectado pelo Google</small><button type="button">Sair da conta</button>'
   el.querySelector('button').onclick=logout
   return
  }
  try{
   config=await api('googleConfig')
   if(!el.isConnected)return
   if(!config.clientId)throw Error()
   if(!mobile)return start(el,code)
   el.innerHTML='<button type="button" class="googleEntry"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.482h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.909c1.702-1.567 2.683-3.875 2.683-6.616Z"/><path fill="#34A853" d="M9 18c2.43 0 4.468-.806 5.957-2.179l-2.909-2.259c-.806.54-1.837.859-3.048.859-2.344 0-4.328-1.583-5.036-3.71H.957v2.332A9 9 0 0 0 9 18Z"/><path fill="#FBBC05" d="M3.964 10.711A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.711V4.957H.957A9 9 0 0 0 0 9c0 1.452.348 2.827.957 4.043Z"/><path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.346l2.582-2.582C13.464.892 11.426 0 9 0A9 9 0 0 0 .957 4.957l3.007 2.332C4.672 5.162 6.656 3.58 9 3.58Z"/></svg>Entrar com o Google</button>'
   el.querySelector('button').onclick=()=>start(el,code)
  }catch{if(el.isConnected)get("retryLogin").hidden=false;el.textContent="Não foi possível conectar ao serviço de login."}
 }
 async function pair(ticket){
  attempt++
  Groups.stop()
  const el=get('groupSpace')
  el.onclick=null;el.onsubmit=null
  el.innerHTML='<section class="gcard"><h2>Conectar o aplicativo</h2><p>Continue somente se você iniciou o login no seu próprio Android. Não use um código enviado por outra pessoa.</p><form><label>Código mostrado no MissaCifras<input inputmode="numeric" autocomplete="off" required pattern="[0-9]{8}" maxlength="8"></label><button class="primary">Continuar</button></form><div id="googlePair"></div></section>'
  el.querySelector('form').onsubmit=async e=>{
   e.preventDefault()
   const area=get('googlePair'),pin=el.querySelector('input').value
   area.textContent=''
   try{
    config=await api('googleConfig')
    if(!config.clientId)throw Error('Login Google aguardando configuração.')
    await button(area,ticket,pin,()=>{el.textContent='Conta confirmada. Volte ao aplicativo MissaCifras.';history.replaceState(null,'',location.pathname)})
   }catch(err){area.textContent=err.message}
  }
 }
 return {logout,session,mount,pair,timeout,boot,gate,nativeResult,returnFromGoogle,locked:()=>locked,defer:fn=>{pending=fn}}
})()
