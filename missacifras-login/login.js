const form=document.querySelector('form'),msg=document.querySelector('p'),area=document.querySelector('#google')
const direct=location.hash.startsWith('#app=')
const ticket=location.hash.match(/^#(?:login|app)=([0-9a-f-]{36})$/)?.[1]
if(!ticket)msg.textContent='Para entrar, abra o aplicativo MissaCifras e toque em Entrar com o Google.'
else if(!direct)form.hidden=false
async function call(action,data={}){
 const r=await fetch('https://missacifras-grupos.tuftedhoney16.chatgpt.site/api/groups',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data})})
 const res=await r.json()
 if(!r.ok)throw Error(res.error)
 return res
}
function retry(error){
 area.replaceChildren();form.hidden=direct;form.querySelector('button').disabled=false
 msg.textContent=error instanceof TypeError?'Verifique a internet e tente novamente.':error.message
}
form.onsubmit=async e=>{
 e.preventDefault()
 const pin=form.querySelector('input').value
 form.querySelector('button').disabled=true
 msg.textContent='Abrindo o Google…'
 try{
  const {clientId}=await call('googleConfig')
  if(!clientId)throw Error('Login indisponível. Tente novamente.')
  if(!window.google?.accounts?.id)await new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='https://accounts.google.com/gsi/client'
   script.onload=resolve;script.onerror=()=>reject(Error('Não foi possível carregar o Google.'))
   document.head.append(script)
  })
  form.hidden=true;msg.textContent=''
  window.google.accounts.id.initialize({client_id:clientId,nonce:ticket,ux_mode:'popup',auto_select:false,callback:async result=>{
   msg.textContent='Confirmando sua conta…'
   try{
    if(direct){
     const {code}=await call('googleAuthorize',{ticket,token:result.credential})
     if(!/^[a-f0-9-]{72}$/.test(code))throw Error('Reinicie o login no aplicativo.')
     let invite=''
     if(new URLSearchParams(location.search).get('v')==='18'){
      try{
       const saved=JSON.parse(localStorage.mcInstallInvite||'null')
       if(saved?.expires>Date.now()&&/^[A-Z2-9]{10}$/.test(saved.code))invite='&invite='+saved.code
       delete localStorage.mcInstallInvite
      }catch{}
     }
     document.querySelector('a').href='intent://login/return?ticket='+ticket+'&code='+code+invite+'#Intent;scheme=missacifras;package=br.app.missacifras.teste;end'
    }else await call('googleComplete',{ticket,pin,token:result.credential})
    history.replaceState(null,'',location.pathname)
    area.replaceChildren();form.remove()
    document.querySelector('h1').textContent='Conta confirmada'
    msg.textContent=direct?'Toque abaixo se o aplicativo não abrir automaticamente.':'Volte ao aplicativo para acessar sua biblioteca. Se o botão não abrir o app, volte pela lista de aplicativos recentes.'
    document.querySelector('a').hidden=false
    if(/Android/i.test(navigator.userAgent))setTimeout(()=>location.replace(document.querySelector('a').href),100)
   }catch(e){retry(e)}
  }})
  window.google.accounts.id.renderButton(area,{theme:'outline',size:'large',locale:'pt_BR',text:'signin_with'})
 }catch(e){retry(e)}
}

if(direct&&ticket){
 document.querySelector('h1').textContent='Entrar no MissaCifras'
 form.onsubmit({preventDefault(){}})
}
