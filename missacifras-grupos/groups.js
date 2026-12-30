const Groups=(()=>{
 const mobile=typeof GROUP_HOST!=='undefined'
 const host=mobile?GROUP_HOST:'https://missacifras-grupos.tuftedhoney16.chatgpt.site'
 const entry='https://morisoft1.github.io/missacifras-grupos/'
 const root=()=>document.getElementById('groupSpace')
 const find=id=>document.getElementById(id)
 const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const roles={admin:'Administrador',leader:'Coordenador',editor:'Editor',member:'Músico',pending:'Aguardando aprovação'}
 const account=()=>typeof GroupLogin==='undefined'?'':GroupLogin.session()
 const mapKey=()=>'mcGoogleGroups'
 const nameKey=()=>'mcGoogleName'
 const recent=()=>JSON.parse(localStorage[mapKey()]||'{}')
 const button=(action,title,style='')=>`<button type="button" data-action="${action}" class="${style}">${escape(title)}</button>`
 const input=(name,label,value='',extra='')=>`<label>${label}<input name="${name}" required maxlength="160" value="${escape(value)}" ${extra}></label>`
 let room,screen,clock,poll,sequence=0,active=0,follow=true,deadline=0,busy=false,epoch=0
 function stop(){
  clearTimeout(poll);clearInterval(clock);sequence++;epoch++;busy=false;room=null
 }
 function notice(msg){const el=find('groupNotice');if(el)el.textContent=msg}
 function render(markup){
  root().innerHTML='<div id="groupNotice" role="status"></div>'+markup
 }
 function home(code=''){
  stop()
  screen='home'
  if(!account())return GroupLogin.gate(code)
  if(mobile)show(head('Grupos')+'<div id="groupSpace"></div>')
  const el=root()
  el.onclick=click;el.onsubmit=submit
  const rooms=Object.entries(recent()).filter(([k])=>/^[A-Z2-9]{10}$/.test(k))
  render(`<section class="groupIntro"><small>MINISTÉRIO DE MÚSICA</small><h2>Toquem juntos</h2><p>Compartilhe o repertório por 24 horas. Cada músico entra após aprovação.</p>
  <div class="groupBtns">${mobile?button('create','Criar grupo','gold'):''}${button('join','Entrar com código')}</div></section>
  <div id="googlePanel"></div><div id="groupForm"></div>
  ${rooms.length?'<h3>Meus grupos</h3>'+rooms.map(([k,r])=>`<button class="groupLink" data-action="open:${k}"><span>${escape(r.title)}<small>${roles[r.role]||''}</small></span> ›</button>`).join(''):''}
  <p class="ghint">Seus grupos estão vinculados à conta Google.</p>`)
  if(typeof GroupLogin!=='undefined')GroupLogin.mount(code)
  if(code){
   const known=recent()[code]
   notice(known?'Abrindo grupo…':'Enviando pedido de entrada…')
   request(known?'get':'join',{code,name:localStorage[nameKey()]||'Músico'})
  }
 }
 function form(action,code=''){
  const create=action==='create'
  find('groupForm').innerHTML=`<form data-form="${action}" class="gcard"><h3>${create?'Novo grupo':'Pedir entrada'}</h3>${input('name','Seu nome',localStorage[nameKey()]||'')}${create?input('title','Nome do grupo'):input('code','Código ou link do convite',code,'autocomplete="off"')}<button class="primary">${create?'Criar grupo':'Solicitar entrada'}</button></form>`
 }
 function remember(){
  const map=recent()
  map[room.code]={title:room.title,role:room.role}
  localStorage[mapKey()]=JSON.stringify(map);localStorage[nameKey()]=room.name
 }
 function forget(code){
  const map=recent();delete map[code];localStorage[mapKey()]=JSON.stringify(map)
 }
 function schedule(){
  clearTimeout(poll)
  if(room&&root())poll=setTimeout(()=>request('get'),document.hidden?15000:screen==='read'?2500:5000)
 }
 function tick(){
  if(!root())return stop()
  if(!room?.music)return
  const left=deadline-Date.now()
  if(left<=0){
   room.music=null;screen='room';drawRoom();notice('O conteúdo de 24 horas expirou.');return
  }
  if(find('groupExpiry'))find('groupExpiry').textContent='Expira em '+Math.floor(left/3600000)+' h '+Math.floor(left/60000%60)+' min'
 }
 async function request(action,data={}){
  if(busy||!root())return
  if(!host)return notice('O servidor dos grupos ainda não foi configurado nesta versão.')
  const gen=epoch,seq=++sequence
  if(action!=='get')busy=true
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000)
  const start=Date.now()
  try{
   if(!account())return GroupLogin.timeout()
   const res=await fetch(host+'/api/groups',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+account()},body:JSON.stringify({action,version:room?.version,code:room?.code,...data})})
   const result=await res.json()
   if(gen!==epoch||seq!==sequence||!root())return
   if(res.status===401&&account())return GroupLogin.timeout(data.code||room?.code)
   if(!res.ok){
    if(action==='get'&&res.status===400){forget(data.code||room?.code);home()}
    notice(result.error||'Não foi possível atualizar o grupo.');return
   }
   if(!mobile&&data.code&&location.hash.slice(1).toUpperCase()===data.code)
    history.replaceState(null,'',location.pathname+location.search)
   if(result.closed){forget(room.code);home();return}
   if(result.same){if(find('groupNotice')?.dataset.offline){notice('');delete find('groupNotice').dataset.offline}return}
   if(!room){active=0;follow=true;screen='room'}
   const prior=room
   room=result;remember()
   deadline=start+Math.max(0,room.expires-room.now)
   if(!room.music||!prior?.music||room.expires!==prior.expires){active=room.music?.index||0;screen='room'}
   if(follow&&room.music)active=room.music.index
   if(action==='edit'||action==='publish'||action==='clear'||action==='join')screen='room'
   if(screen==='edit'&&room.music&&canEdit()&&action==='get'){
    notice('O grupo mudou. Confira a versão atual antes de aplicar a edição.');return
   }
   if(screen==='publish'&&manager()&&action==='get')return
   if(screen==='invite'&&manager()&&action==='get')return
   if(screen==='read'&&room.music){
    if(action==='select'||prior.role!==room.role||prior?.music?.index!==room.music.index||prior?.music?.songs[active]?.c!==room.music.songs[active]?.c)read()
   }else drawRoom()
   clearInterval(clock);clock=setInterval(tick,1000);tick()
  }catch{
   if(gen===epoch&&root()){
    notice('Sem conexão com o grupo. Confira a internet e tente novamente.')
    find('groupNotice').dataset.offline='yes'
    if(room&&room.music){room.music=null;room.version=-1;screen='room';drawRoom();notice('Conexão interrompida. Reconectando…')}
   }
  }finally{
   clearTimeout(timeout)
   if(gen===epoch&&seq===sequence){busy=false;schedule()}
  }
 }
 const manager=()=>['admin','leader'].includes(room.role)
 const canEdit=()=>manager()||room.role==='editor'
 function heading(){
  return `<div class="groupBtns">${button('home','‹ Grupos')}<small>${roles[room.role]}</small></div><h2>${escape(room.title)}</h2>`
 }
 function drawRoom(){
  screen='room'
  const m=room.music,pending=room.role==='pending'
  const people=room.people||[],requests=people.filter(p=>p.role==='pending')
  const member=p=>{
   const control=p.id!==room.id&&p.role!=='admin'&&(room.role==='admin'||p.role!=='leader')
   return `<div class="groupMember"><b>${escape(p.name)}</b> · ${roles[p.role]}<small>Identificação ${p.id.slice(0,6)}</small>
   ${control?'<div class="groupBtns">'+(p.role==='pending'?button('member:'+p.id,'Aprovar','primary'):
    ['member','editor',...(room.role==='admin'?['leader']:[])].filter(r=>r!==p.role).map(r=>button(r+':'+p.id,roles[r])).join(''))+button('remove:'+p.id,p.role==='pending'?'Recusar':'Remover','danger')+'</div>':''}</div>`
  }
  render(heading()+(pending?`<section class="gcard"><h3>Pedido enviado</h3><p>Aguarde a aprovação. Informe ao coordenador sua identificação <b>${room.id.slice(0,6)}</b> para confirmar seu pedido.</p></section>`:
  `<div class="groupBtns">${manager()?button('invite','Convidar')+(mobile?button('publish','Compartilhar repertório','primary'):''):''}</div>
   ${requests.length?'<section class="gcard"><h3>Pedidos de entrada</h3>'+requests.map(member).join('')+'</section>':''}
   <section class="gcard">${m?`<small id="groupExpiry"></small><h3>${escape(m.title)}</h3>
   ${button('follow','Acompanhar apresentação','primary')}
   ${m.songs.map((s,i)=>`<button data-action="read:${i}" class="groupLink ${i===m.index?'liveSong':''}"><span><small>${i===m.index?'Agora · ':''}${escape(s.moment)}</small>${escape(s.t)}</span> ›</button>`).join('')}
   ${manager()?button('clear','Retirar repertório','danger'):''}`:'<h3>Sem repertório compartilhado</h3><p>O administrador ou coordenador pode publicar uma lista de músicas.</p>'}</section>
   ${people.length?'<details class="gcard"><summary>Integrantes ('+(people.length-requests.length)+')</summary>'+people.filter(p=>p.role!=='pending').map(member).join('')+'</details>':''}`)+
   button(room.role==='admin'?'destroy':'leave',room.role==='admin'?'Encerrar grupo':pending?'Cancelar pedido':'Sair do grupo','danger'))
  tick()
 }
 function invite(){
  screen='invite'
  const url=entry+'#'+room.code
  const qr=qrcode(0,'M');qr.addData(url);qr.make()
  render(button('room','‹ Voltar')+`<section class="gcard groupInvite"><h3>Convite para ${escape(room.title)}</h3>${qr.createSvgTag(5,4)}<strong>${room.code}</strong><p>O QR Code abre o pedido no navegador. No Android, insira o código em Grupos.</p>${button('share','Compartilhar convite','primary')}<p>Confirme a identificação de cada músico antes de aprovar.</p></section>`)
 }
 function publish(){
  screen='publish'
  render(button('room','‹ Voltar')+`<form class="gcard" data-form="publish"><h3>Compartilhar por 24 horas</h3><label>Repertório<select name="list">${L.map((l,i)=>'<option value="'+i+'">'+escape(l.t)+'</option>').join('')}</select></label><p id="selection"></p><p>Somente letras e cifras. Partituras, gravações e anotações pessoais ficam no aparelho.</p><button class="primary">Compartilhar no grupo</button></form>`)
  const sel=root().querySelector('select')
  sel.onchange=()=>{
   const list=L[+sel.value],songs=(list?.items||[]).filter(([i])=>S[i]&&!S[i].deleted&&S[i].c?.trim())
   find('selection').textContent=L.length?songs.length+' de '+list.items.length+' músicas com letra ou cifra.':'Crie primeiro uma lista na aba Repertórios.'
   root().querySelector('form button').disabled=!songs.length
  };sel.onchange()
 }
 function read(){
  screen='read';schedule()
  const m=room.music,s=m.songs[active],live=manager()&&follow
  const lines=s.c.split('\n').map(line=>{
   const test=line.trim().replace(/^\[[^\]]+\]\s*/,'')
   return test&&test.split(/\s+/).every(t=>/^[A-G][#b]?(?:m|maj|dim|sus|add|M|[\d()+#b-])*(?:\/[A-G][#b]?)?$/.test(t))?'<b>'+escape(line)+'</b>':escape(line)
  })
  render(`<div class="groupBtns">${button('room','‹ Grupo')}${canEdit()?button('edit','Editar'):''}<small id="groupExpiry"></small></div>
  <h2>${escape(s.t)}</h2><p>${escape(s.moment)} · ${escape(s.a)}</p>
  <div class="groupBtns">${follow?button('pause',live?'Conduzindo · Pausar':'Seguindo · Pausar'):button('follow','Acompanhar')}${manager()&&!follow?button('lead','Mostrar a todos','primary'):''}</div>
  <pre class="groupChart">${lines.join('\n')}</pre>
  <div class="groupBtns groupStep">${active?button('prev','‹ Anterior'):''}<span>${active+1} / ${m.songs.length}</span>${active<m.songs.length-1?button('next','Próxima ›'):''}</div>`)
  tick();scrollTo(0,0)
 }
 function submit(e){
  e.preventDefault()
  const f=e.target,data=Object.fromEntries(new FormData(f)),action=f.dataset.form
  if(action==='join')data.code=data.code.trim().split('#').pop().toUpperCase()
  if(action==='publish'){
   if(room.music&&!confirm('Substituir o repertório atual para todos?'))return
   const l=L[+data.list]
   return request(action,{title:l.t,songs:l.items.filter(([i])=>S[i]&&!S[i].deleted&&S[i].c?.trim()).map(([i,moment])=>{
    const {t,a,c,shift,capo}=S[i]
    return {t,a,moment,c:c.split('\n').map(line=>shiftLine(line,shift||0)).join('\n')}
   })})
  }
  if(action==='edit'){if(+f.dataset.version!==room.version)return notice('O grupo mudou. Volte e confira a versão mais recente.');data.index=active}
  request(action,data)
 }
 function click(e){
  const btn=e.target.closest('[data-action]')
  if(!btn||busy)return
  const [a,id]=btn.dataset.action.split(':')
  if(a==='home')return home()
  if(a==='join'||a==='create')return form(a)
  if(a==='open')return request('get',{code:id})
  if(!room)return
  if(a==='room')return drawRoom()
  if(a==='invite')return invite()
  if(a==='share'){
   const text='MissaCifras · '+room.title+'\nSolicite entrada com o código '+room.code+' ou abra '+entry+'#'+room.code
   if(mobile)return Android.share(text)
   if(navigator.share)return navigator.share({text}).catch(()=>{})
   return navigator.clipboard.writeText(text).then(()=>notice('Convite copiado.'))
  }
  if(a==='publish')return publish()
  if(a==='read'||a==='follow'||a==='pause'){follow=a==='follow';active=a==='read'?+id:follow?room.music.index:active;return read()}
  if(a==='next'||a==='prev'||a==='lead'){
   const index=active+(a==='next'?1:a==='prev'?-1:0)
   if(a==='lead'||follow&&manager()){follow=true;return request('select',{index})}
   follow=false;active=index;return read()
  }
  if(a==='edit'){
   screen='edit';follow=false
   return render(button('room','‹ Voltar')+`<form class="gcard" data-form="edit" data-version="${room.version}"><h3>Editar a cópia do grupo</h3><textarea name="c" rows="14" required maxlength="80000">${escape(room.music.songs[active].c)}</textarea><p>A edição não altera a biblioteca pessoal nem renova o prazo.</p><button class="primary">Aplicar ao grupo</button></form>`)
  }
  if(['remove','destroy','leave','clear'].includes(a)&&!confirm('Confirmar a ação “'+btn.textContent+'”?'))return
  if(['member','editor','leader'].includes(a))return request('role',{role:a,id})
  request(a,{id})
 }
 function back(){if(!root())return false;if(room&&screen!=='room')drawRoom();else if(room||find('groupForm')?.children.length)home();else return false;return true}
 window.addEventListener('pageshow',e=>{if(e.persisted&&room)request('get')})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room){tick();request('get')}})
 return {home,back,stop}
})()
