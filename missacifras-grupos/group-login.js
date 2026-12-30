const GroupLogin=(()=>{
 const mobile=typeof GROUP_HOST!=='undefined'
 const service=mobile?GROUP_HOST:'https://missacifras-grupos.tuftedhoney16.chatgpt.site'
 const entry='https://morisoft1.github.io/missacifras-grupos/'
 const session=()=>localStorage.mcGoogleSession||''
 const get=id=>document.getElementById(id)
 let config,check
 async function api(action,data={},key=''){
  const headers={'Content-Type':'application/json'}
  if(key)headers.Authorization='Bearer '+key
  const res=await fetch(service+'/api/groups',{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',headers,body:JSON.stringify({action,...data})})
  const response=await res.json()
  if(!res.ok)throw Error(response.error||'Não foi possível confirmar a conta.')
  return response
 }
 function clear(){
  clearTimeout(check)
  delete localStorage.mcGoogleSession
  delete localStorage.mcGoogleGroups
  delete localStorage.mcGoogleName
 }
 function timeout(){
  clear()
  Groups.home()
  get('groupNotice').textContent='A sessão Google terminou. Entre novamente para recuperar seus grupos.'
 }
 async function logout(){
  if(!confirm('Sair da conta Google neste aparelho? Os grupos da conta serão mantidos.'))return
  try{await api('googleLogout',{},session())}
  catch{get('groupNotice').textContent='Não foi possível encerrar a sessão no servidor. Tente novamente com internet.';return}
  clear();Groups.home()
 }
 async function finish(key,el,code,expires){
  if(!el.isConnected)return
  if(Date.now()>expires){el.textContent='Pedido expirado. Inicie outro login.';return}
  try{
   const result=await api('googleStatus',{},key)
   if(!el.isConnected)return
   if(result.waiting){check=setTimeout(()=>finish(key,el,code,expires),2400);return}
   clear()
   localStorage.mcGoogleSession=key
   localStorage.mcGoogleGroups=JSON.stringify(Object.fromEntries(result.rooms.map(r=>[r.code,{title:r.title,role:r.role}])))
   Groups.home(code)
  }catch(err){if(el.isConnected)el.textContent=err.message}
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
    if(el.isConnected)onSuccess()
   }catch(err){msg.textContent=err.message}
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
   el.innerHTML='<p>Os grupos da conta ficam separados dos grupos locais. O login não envia sua biblioteca.</p>'
   if(mobile){
    const display=document.createElement('strong')
    display.textContent=pin.slice(0,4)+' '+pin.slice(4)
    const open=document.createElement('button')
    open.type='button';open.textContent='Continuar no navegador'
    open.onclick=()=>Android.external(entry+'#login='+ticket)
    el.append('Informe este código no navegador em até cinco minutos e volte ao aplicativo. Não compartilhe o código.',display,open)
    finish(key,el,code,expires)
   }else await button(el,ticket,pin,()=>finish(key,el,code,expires))
  }catch(err){el.textContent=err.message}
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
   if(!config.clientId||!el.isConnected)return
   el.innerHTML='<button type="button">Acessar grupos com Google</button>'
   el.querySelector('button').onclick=()=>start(el,code)
  }catch{}
 }
 async function pair(ticket){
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
 return {session,mount,pair,timeout}
})()
