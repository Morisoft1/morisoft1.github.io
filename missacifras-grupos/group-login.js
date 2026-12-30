const GroupLogin=(()=>{
 const mobile=typeof GROUP_HOST!=='undefined'
 const service=mobile?GROUP_HOST:'https://missacifras-grupos.tuftedhoney16.chatgpt.site'
 const entry='https://morisoft1.github.io/missacifras-grupos/'
 const session=()=>localStorage.mcGoogleSession||''
 const get=id=>document.getElementById(id)
 let config,check,pending,locked=mobile,attempt=0
 function gate(code='',checking=false){
  Groups.stop()
  if(mobile){
   locked=true
   document.body.classList.add('loginLocked')
   show('<div id="groupSpace"></div>')
  }
  const root=get('groupSpace')
  root.onclick=null;root.onsubmit=null
  root.innerHTML='<section class="gcard signIn"><h2>'+ (mobile?'Entrar no MissaCifras':'Entre para acessar os grupos')+'</h2><p>'+(mobile?'Sua biblioteca fica neste aparelho.':code?'Ao entrar, seu pedido será enviado com seu nome para aprovação do coordenador ou administrador.':'Entre com sua conta Google para acessar seus grupos ou informar um código de convite.')+'</p><div id="groupNotice" role="status"></div><div id="googlePanel"></div><button id="retryLogin" hidden>Tentar novamente</button></section>'
  get('retryLogin').onclick=()=>boot(code)
  if(checking)get('groupNotice').textContent='Verificando sessão…'
  else mount(code)
 }
 function enter(code){
  if(!mobile)return Groups.home(code)
  locked=false
  document.body.classList.remove('loginLocked')
  go(code?3:0)
  const resume=pending;pending=null;resume?.()
 }
 function remember(result){
  localStorage.mcLoginUntil=String(Date.now()+result.expires-result.now)
  localStorage.mcGoogleGroups=JSON.stringify(Object.fromEntries(result.rooms.map(r=>[r.code,{title:r.title,role:r.role}])))
 }
 async function boot(code=''){
  const id=++attempt,key=session()
  if(!key)return gate(code)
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
  delete localStorage.mcGoogleSession
  delete localStorage.mcGoogleGroups
  delete localStorage.mcGoogleName
  delete localStorage.mcLoginUntil
 }
 function timeout(code){
  clear()
  gate(code)
  get('groupNotice').textContent='A sessão Google terminou. Entre novamente para recuperar seus grupos.'
 }
 async function logout(){
  if(!confirm('Sair da conta Google neste aparelho? Os grupos da conta serão mantidos.'))return
  try{await api('googleLogout',{},session())}
  catch{get('groupNotice').textContent='Não foi possível encerrar a sessão no servidor. Tente novamente com internet.';return}
  clear();Groups.home()
 }
 async function finish(key,el,code,expires,name){
  if(!el.isConnected)return
  if(Date.now()>expires){get('retryLogin').hidden=false;el.textContent='Pedido expirado. Inicie outro login.';return}
  try{
   const result=await api('googleStatus',{},key)
   if(!el.isConnected)return
   if(result.waiting){check=setTimeout(()=>finish(key,el,code,expires,name),2400);return}
   clear()
   if(name)localStorage.mcGoogleName=name
   localStorage.mcGoogleSession=key
   remember(result)
   enter(code)
  }catch(err){if(el.isConnected){get('retryLogin').hidden=false;el.textContent=err.message}}
 }
 async function button(el,ticket,pin,onSuccess){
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
    await api('googleComplete',{ticket,pin,token:result.credential})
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
 async function start(el,code){
  el.textContent='Preparando acesso…'
  try{
   const key='g.'+Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
   const {ticket,pin}=await api('googleStart',{},key)
   if(!el.isConnected)return
   const expires=Date.now()+300000
   el.innerHTML='<p>O login não envia sua biblioteca.</p>'
   if(mobile){
    const display=document.createElement('strong')
    display.textContent=pin.slice(0,4)+' '+pin.slice(4)
    const open=document.createElement('button')
    open.type='button';open.textContent='Continuar no navegador'
    open.onclick=()=>Android.external(entry+'#login='+ticket)
    el.append('Informe este código no navegador em até cinco minutos e volte ao aplicativo. Não compartilhe o código.',display,open)
    finish(key,el,code,expires)
   }else await button(el,ticket,pin,name=>finish(key,el,code,expires,name))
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
 return {session,mount,pair,timeout,boot,gate,locked:()=>locked,defer:fn=>{pending=fn}}
})()
