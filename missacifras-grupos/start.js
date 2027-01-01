function rememberInstall(code){
 try{localStorage.mcInstallInvite=JSON.stringify({code,expires:Date.now()+30*60000})}catch{}
}
function enter(){
 document.getElementById('inviteDownload')?.remove()
 const pair=location.hash.match(/^#login=([0-9a-f-]{36})$/)
 if(pair)return GroupLogin.pair(pair[1])
 const code=location.hash.slice(1).toUpperCase()
 if(!/^[A-Z2-9]{10}$/.test(code))return GroupLogin.boot()
 if(!/Android/i.test(navigator.userAgent))return GroupLogin.boot(code)
 if(GroupLogin.session()){
  const download=document.createElement('a')
  download.id='inviteDownload'
  download.href='./MissaCifras.apk'
  download.download='MissaCifras.apk'
  download.textContent='Baixar MissaCifras para Android'
  download.className='openApp'
  download.onclick=()=>rememberInstall(code)
  document.getElementById('groupSpace').before(download)
  return GroupLogin.boot(code)
 }
 Groups.stop()
 const root=document.getElementById('groupSpace')
 root.onclick=root.onsubmit=null
 root.innerHTML=`<section class="groupIntro"><small>CONVITE DE GRUPO</small><h2>Toquem juntos</h2>
 <p>Instale o MissaCifras e entre com o Google. Seu pedido será enviado para aprovação.</p>
 <a id="install" download="MissaCifras.apk" href="./MissaCifras.apk" style="display:block;text-align:center;background:#ffda76;color:#102a43;font-weight:600;text-decoration:none;border-radius:12px;padding:14px">Baixar MissaCifras</a></section>
 <section class="gcard"><h3>Já instalou?</h3><a id="resumeInvite" class="openApp">Abrir convite no MissaCifras</a>
 <p id="instructions" role="status">Se o convite não abrir depois da instalação, volte aqui e toque em abrir. Código do grupo <strong>${code}</strong></p>
 <button id="useWeb">Continuar pelo navegador</button></section>`
 const open=root.querySelector('#resumeInvite')
 open.href='intent://invite/'+code+'#Intent;scheme=missacifras;package=br.app.missacifras.teste;end'
 root.querySelector('#install').onclick=()=>{
  rememberInstall(code)
  root.querySelector('#instructions').textContent='Abra MissaCifras.apk nos downloads e confirme a instalação. Use este navegador para entrar com o Google ou volte aqui e abra o convite. Código '+code
 }
 function clear(){try{delete localStorage.mcInstallInvite}catch{}}
 open.onclick=clear
 root.querySelector('#useWeb').onclick=()=>{clear();GroupLogin.boot(code)}
}
window.addEventListener('hashchange',enter)
window.addEventListener('pageshow',e=>{if(e.persisted)enter()})
window.addEventListener('storage',e=>{if(e.key==='mcGoogleSession'||e.key===null)enter()})
enter()
