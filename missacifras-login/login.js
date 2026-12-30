const form=document.querySelector('form'),msg=document.querySelector('p'),area=document.querySelector('#google')
const ticket=location.hash.match(/^#login=([0-9a-f-]{36})$/)?.[1]
if(!ticket)msg.textContent='Para entrar, abra o aplicativo MissaCifras e toque em Entrar com o Google.'
else form.hidden=false
async function call(action,data={}){
 const r=await fetch('https://missacifras-grupos.tuftedhoney16.chatgpt.site/api/groups',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data})})
 const res=await r.json()
 if(!r.ok)throw Error(res.error)
 return res
}
function retry(error){
 area.replaceChildren();form.hidden=false;form.querySelector('button').disabled=false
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
    await call('googleComplete',{ticket,pin,token:result.credential})
    history.replaceState(null,'',location.pathname)
    area.replaceChildren();form.remove()
    document.querySelector('h1').textContent='Conta confirmada'
    msg.textContent='Volte ao aplicativo para acessar sua biblioteca. Se o botão não abrir o app, volte pela lista de aplicativos recentes.'
    document.querySelector('a').hidden=false
    if(/Android/i.test(navigator.userAgent))location.replace(document.querySelector('a').href)
   }catch(e){retry(e)}
  }})
  window.google.accounts.id.renderButton(area,{theme:'outline',size:'large',locale:'pt_BR',text:'signin_with'})
 }catch(e){retry(e)}
}
