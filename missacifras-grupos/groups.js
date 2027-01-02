const Groups=(()=>{
 const mobile=typeof GROUP_HOST!=='undefined'
 const host=mobile?GROUP_HOST:'https://missacifras-grupos.tuftedhoney16.chatgpt.site'
 const entry='https://morisoft1.github.io/missacifras-grupos/'
 const root=()=>document.getElementById('groupSpace')
 const find=id=>document.getElementById(id)
 const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const roles={admin:'Administrador',leader:'Coordenador',editor:'Músico',member:'Músico',pending:'Aguardando aprovação'}
 const account=()=>typeof GroupLogin==='undefined'?'':GroupLogin.session()
 const mapKey=()=>'mcGoogleGroups'
 const nameKey=()=>'mcGoogleName'
 const recent=()=>JSON.parse(localStorage[mapKey()]||'{}')
 const button=(action,title,style='')=>`<button type="button" data-action="${action}" class="${style}">${escape(title)}</button>`
 const input=(name,label,value='',extra='')=>`<label>${label}<input name="${name}" required maxlength="160" value="${escape(value)}" ${extra}></label>`
 let room,screen,clock,poll,sequence=0,active=0,follow=true,deadline=0,busy=false,epoch=0
 let nearby='',btText='',lastCheck=0,localIndex=null
 const btAvailable=()=>mobile&&typeof Android!=='undefined'&&!!Android.btStart
 function disconnect(){
  if(nearby&&btAvailable())Android.btStop()
  nearby='';btText='';localIndex=null
 }
 function btStatus(msg){
  if(!nearby)return
  btText=msg
  if(find('btText'))find('btText').textContent=msg
  if(nearby==='host'&&room?.music?.sync&&manager())Android.btSend(room.music.sync,room.music.index)
 }
 function btSong(token,index){
  if(nearby!=='listen'||!room?.music||room.music.sync!==token||!room.music.songs[index]||Date.now()>=Math.min(deadline,lastCheck+120000))return
  localIndex=index
  if(follow&&screen==='read'&&active!==index){active=index;read()}
 }
 let channel=''
 function connectNearby(){
  if(!btAvailable()||!room?.music?.sync||localStorage.mcNearby==='off')return
  const mode=manager()?'host':'listen'
  if(channel===room.music.sync&&mode===nearby)return
  disconnect();channel=room.music.sync;nearby=mode
  Android.btStart(mode==='host',channel)
 }
 function stop(){
  disconnect()
  clearTimeout(poll);clearInterval(clock);sequence++;epoch++;busy=false;room=null
 }
 function notice(msg){const el=find('groupNotice');if(el)el.textContent=msg}
 function render(markup){
  root().classList.toggle('roomsHome',screen==='home'&&markup.includes('roomScroll'))
  root().classList.toggle('liveReader',screen==='read')
  root().innerHTML='<div id="groupNotice" role="status"></div>'+markup
 }
 function sizeHome(){
  const list=root()?.querySelector('.roomScroll')
  if(!list)return
  const nav=mobile&&document.querySelector('aside nav')
  const bottom=nav&&getComputedStyle(nav).position==='fixed'?nav.getBoundingClientRect().top:innerHeight
  root().style.setProperty('--rooms-height',Math.max(160,bottom-root().getBoundingClientRect().top-2)+'px')
 }
 window.addEventListener('resize',sizeHome)
 function home(code=''){
  stop()
  screen='home'
  if(!account())return GroupLogin.gate(code)
  if(mobile)show(head('Grupos')+'<div id="groupSpace"></div>')
  const el=root()
  el.onclick=click;el.onsubmit=submit
  const rooms=Object.entries(recent()).filter(([k])=>/^[A-Z2-9]{10}$/.test(k))
  render(`<div class="myGroups"><h3>Meus grupos</h3>${mobile?button('create','+ Criar grupo','gold'):''}</div>
  <div class="roomScroll"><div id="groupForm"></div>
  ${rooms.length?rooms.map(([k,r])=>`<button class="groupLink" data-action="open:${k}"><span><strong>${escape(r.title)}</strong><small>${roles[r.role]||''}</small></span> ›</button>`).join(''):'<p>Você ainda não participa de nenhum grupo.</p>'}
  <p class="ghint">Seus grupos estão vinculados à conta Google.</p><div id="googlePanel"></div></div>
  <details class="joinGroup"><summary>Entrar com código</summary>
  <form class="gcard" data-form="join">
  ${input('code','Código do grupo','','placeholder="Digite o código ou cole o convite" autocapitalize="characters" autocomplete="off" spellcheck="false"')}
  ${localStorage[nameKey()]?'':input('name','Seu nome')}
  <button class="primary">Solicitar entrada</button></form></details>
  `)
  sizeHome()
  if(!mobile)GroupLogin.mount(code)
  if(code){
   const known=recent()[code]
   notice(known?'Abrindo grupo…':'Enviando pedido de entrada…')
   request('join',{code,name:localStorage[nameKey()]||'Músico'})
  }
 }
 function form(action,code=''){
  const create=action==='create'
  root().querySelector(".joinGroup").open=false
  root().querySelector('.roomScroll').scrollTop=0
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
  if(room&&root())poll=setTimeout(()=>request('get'),document.hidden?15000:screen==='read'?(follow&&!find('groupNotice')?.dataset.offline?550:2500):5000)
 }
 function tick(){
  if(!root())return stop()
  if(!room?.music)return
  if(nearby&&Date.now()-lastCheck>120000){
   disconnect();room.music=null;room.version=-1;drawRoom();notice('Reconecte para confirmar a participação.');return
  }
  const left=deadline-Date.now()
  if(left<=0){
   disconnect();room.music=null;room.version=-1;screen='room';drawRoom();notice('O conteúdo de 24 horas expirou.');return
  }
  if(find('groupExpiry'))find('groupExpiry').textContent=room.music.massDate&&left>86400000?'Ensaio · Missa em '+room.music.massDate.split('-').reverse().join('/')+' · disponível até o fim desse dia':'Expira em '+[Math.floor(Math.ceil(left/1000)/3600),Math.floor(Math.ceil(left/1000)/60)%60,Math.ceil(left/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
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
    if((action==='get'||result.error?.startsWith('Seu acesso foi encerrado')||result.error?.startsWith('Grupo não encontrado'))&&res.status===400){forget(data.code||room?.code);home()}
    notice(result.error||'Não foi possível atualizar o grupo.');return
   }
   if(data.code===localStorage.mcInvite)delete localStorage.mcInvite
   if(!mobile&&data.code&&location.hash.slice(1).toUpperCase()===data.code)
    history.replaceState(null,'',location.pathname+location.search)
   lastCheck=Date.now()
   if(action==='select'||action==='get')localIndex=null
   if(result.closed){forget(room.code);home();return}
   if(result.same){
    if(screen==='read'&&follow&&room.music&&active!==room.music.index){active=room.music.index;read()}
    if(find('groupNotice')?.dataset.offline){notice('');delete find('groupNotice').dataset.offline}return}
   if(!room){active=0;follow=true;screen='room'}
   const prior=room
   room=result;remember()
   if(!room.music||nearby==='host'&&!manager())disconnect()
   connectNearby()
   if(nearby==='host'&&room.music?.sync&&manager())Android.btSend(room.music.sync,room.music.index)
   deadline=start+Math.max(0,room.expires-room.now)
   const replaced=room.music?.sync!==prior?.music?.sync||room.expires!==prior?.expires||room.music?.batch!==prior?.music?.batch
   if(!room.music||!prior?.music||replaced){active=room.music?.index||0;if(!room.music||screen!=='read')screen='room'}
   if(follow&&room.music)active=room.music.index
   if(action==='select'&&room.music){follow=true;active=room.music.index;screen='read'}
   if(action==='edit'){follow=resumeFollow;active=follow?room.music.index:active;screen='read';read();notice('Alteração enviada ao grupo.');return}
   if(action==='publish'||action==='clear'||action==='join')screen='room'
   if(screen==='edit'&&room.music&&canEdit()&&!replaced&&action==='get'){
    const form=root().querySelector('form[data-form=edit]')
    if(form&&form.querySelector('textarea').defaultValue===room.music.songs[active].c.replace(/\r\n/g,'\n')){form.dataset.version=room.version;return}
    notice('O grupo mudou. Confira a versão atual antes de aplicar a edição.');return
   }
   if(screen==='publish'&&manager()&&action==='get')return
   if(screen==='invite'&&manager()&&action==='get')return
   if(screen==='read'&&room.music){
    if(replaced||action==='select'||prior.role!==room.role||(follow&&prior?.music?.index!==room.music.index)||prior?.music?.songs[active]?.c!==room.music.songs[active]?.c)read()
   }else drawRoom()
   clearInterval(clock);clock=setInterval(tick,1000);tick()
  }catch{
   if(gen===epoch&&seq===sequence&&root()){
    notice('Sem conexão com o grupo. Confira a internet e tente novamente.')
    find('groupNotice').dataset.offline='yes'
    if(nearby&&room?.music&&Date.now()<Math.min(deadline,lastCheck+120000)){
     if(action==='select'&&manager()&&nearby==='host'&&room.music.songs[data.index]){
      active=data.index;localIndex=active;Android.btSend(room.music.sync,active);read()
     }
     notice('Reconectando à apresentação…');return
    }
    if(room&&room.music){room.music=null;room.version=-1;screen='room';drawRoom();notice('Conexão interrompida. Reconectando…')}
   }
  }finally{
   clearTimeout(timeout)
   if(gen===epoch&&seq===sequence){busy=false;schedule()}
  }
 }
 const manager=()=>['admin','leader'].includes(room.role)
 const canEdit=()=>manager()
 function heading(){
  return `<div class="groupBtns">${button('home','‹ Grupos')}<small>${roles[room.role]}</small></div><h2>${escape(room.title)}</h2>`
 }
 function drawRoom(){
  connectNearby()
  screen='room'
  const m=room.music,pending=room.role==='pending'
  const people=room.people||[],requests=people.filter(p=>p.role==='pending')
  const member=p=>{
   const control=p.id!==room.id&&p.role!=='admin'&&(room.role==='admin'||p.role!=='leader')
   return `<div class="groupMember"><b>${escape(p.name)}</b> · ${roles[p.role]}<small>Identificação ${p.id.slice(0,6)}</small>
   ${control?'<div class="groupBtns">'+(p.role==='pending'?button('member:'+p.id,'Aprovar como músico','primary'):
    ['member',...(room.role==='admin'?['leader']:[])].filter(r=>r!==p.role).map(r=>button(r+':'+p.id,r==='leader'?'Tornar coordenador':'Retirar coordenação')).join(''))+button('remove:'+p.id,p.role==='pending'?'Recusar':'Remover','danger')+'</div>':''}</div>`
  }
  render(heading()+(pending?`<section class="gcard"><h3>Aguardando aprovação</h3><p>Aguarde a aprovação. Informe ao coordenador sua identificação <b>${room.id.slice(0,6)}</b> para confirmar seu pedido.</p></section>`:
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
  render(button('room','‹ Voltar')+`<section class="gcard groupInvite"><h3>Convite para ${escape(room.title)}</h3>${qr.createSvgTag(5,4)}<strong>${room.code}</strong><p>Abra o convite para solicitar entrada com sua conta Google.</p>${button('share','Compartilhar convite','primary')}<p>Confirme a identificação de cada músico antes de aprovar.</p></section>`)
 }
 let resumeFollow=false
 function shareList(list){
  const massDate=list.m===0?'':list.date||''
  const offset=massDate?new Date(massDate+'T00:00:00').getTimezoneOffset():0
  const songs=[]
  for(const [i,moment] of list.items){
   const s=S[i]
   if(!s||s.deleted||!s.c?.trim())continue
   const c=s.c.split('\n').map(line=>shiftLine(line,s.shift||0)).join('\n')
   songs.push({t:s.t,a:s.a,moment,c})
  }
  return request('publish',{title:list.t,songs,massDate,offset})
 }
 function publish(){
  screen='publish'
  render(button('room','‹ Voltar')+`<form class="gcard" data-form="publish"><h3>Compartilhar repertório</h3><label>Repertório<select name="list">${L.map((l,i)=>'<option value="'+i+'">'+escape(l.t)+'</option>').join('')}</select></label><p id="selection"></p><p>Gravações e anotações do aplicativo ficam no aparelho.</p><button class="primary">Compartilhar no grupo</button></form>`)
  const sel=root().querySelector('select')
  sel.onchange=()=>{
   const list=L[+sel.value],songs=(list?.items||[]).filter(([i])=>S[i]&&!S[i].deleted&&(S[i].c?.trim()))
   find('selection').textContent=L.length?songs.length+' de '+list.items.length+' músicas para compartilhar.':'Crie primeiro uma lista na aba Repertórios.'
   if(list)find('selection').textContent+=list.date&&list.m!==0?' Disponível desde agora até o fim de '+list.date.split('-').reverse().join('/')+'.':' Disponível por 24 horas após a publicação.'
   root().querySelector('form button').disabled=!songs.length
  };sel.onchange()
 }
 function layoutChart(){
  const chart=root()?.querySelector('.groupChart')
  if(!chart||!room?.music)return
  const probe=document.createElement('span')
  probe.textContent='0000000000'
  chart.append(probe)
  const width=probe.getBoundingClientRect().width/10
  probe.remove()
  const style=getComputedStyle(chart)
  const limit=width?Math.max(10,Math.floor((chart.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-1)/width)):80
  const lines=room.music.songs[active].c.normalize('NFC').replace(/\r/g,'').replace(/\t/g,'    ').split('\n')
  const chords=line=>{
   const test=line.trim().replace(/^\[[^\]]+\]\s*/,'')
   return test&&test.split(/\s+/).every(t=>/^[A-G][#b]?(?:m|maj|dim|sus|add|M|[\d()+#b-])*(?:\/[A-G][#b]?)?$/.test(t))
  }
  const out=[]
  for(let i=0;i<lines.length;i++){
   let top='',bottom=lines[i]
   if(chords(bottom)){
    top=bottom
    bottom=lines[i+1]?.trim()&&!chords(lines[i+1])?lines[++i]:''
   }
   if(!top&&!bottom.trim()){out.push('');continue}
   while(top||bottom){
    let end=limit
    if(Math.max(top.length,bottom.length)>limit){
     // Keep both rows on the same character grid and avoid splitting a chord.
     const safe=n=>!top[n]||/\s/.test(top[n])||/\s/.test(top[n-1])
     while(end>0&&(!safe(end)||(bottom[end]&&!/\s/.test(bottom[end-1])&&!/\s/.test(bottom[end]))))end--
     if(!end){end=limit;while(end>1&&!safe(end))end--}
    }
    const notes=top.slice(0,end).trimEnd(),words=bottom.slice(0,end).trimEnd()
    if(notes)out.push('<strong>'+escape(notes)+'</strong>')
    if(words)out.push(escape(words))
    top=top.slice(end);bottom=bottom.slice(end)
    const pad=Math.min(top.search(/\S/)<0?Infinity:top.search(/\S/),bottom.search(/\S/)<0?Infinity:bottom.search(/\S/))
    top=top.slice(pad);bottom=bottom.slice(pad)
   }
  }
  chart.innerHTML=out.join('\n')
 }
 window.addEventListener('resize',layoutChart)
 function read(){
  connectNearby()
  screen='read';schedule()
  const m=room.music,s=m.songs[active]
  const icon=(a,label,path)=>`<button data-action="${a}" aria-label="${label}" title="${label}"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg></button>`
  render(`<div class="liveTop">${icon('room','Voltar ao grupo','M20 12H4m7-7-7 7 7 7')}<h2>${escape(s.t)} <small>${escape(s.moment)}</small></h2>
  ${follow?button('pause','Pausar'):button('follow','Acompanhar')}
  ${canEdit()?icon('edit','Editar cifra','M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4'):''}</div>
  <pre class="groupChart"></pre>
  <div class="groupBtns groupStep">${active?icon('prev','Anterior','M15 5l-7 7 7 7'):''}${manager()?'<button class="jumpButton" data-action="repertoire" aria-haspopup="dialog" title="Abrir repertório" aria-label="Abrir repertório"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h.1M4 12h.1M4 18h.1M9 6h11M9 12h11M9 18h11"/></svg><small>'+(active+1)+'/'+m.songs.length+'</small></button>':'<span>'+(active+1)+' / '+m.songs.length+'</span>'}${active<m.songs.length-1?icon('next','Próxima','M9 5l7 7-7 7'):''}</div>`)
  layoutChart()
  tick();scrollTo(0,0)
 }
 function submit(e){
  e.preventDefault()
  const f=e.target,data=Object.fromEntries(new FormData(f)),action=f.dataset.form
  if(action==='join'){
   data.code=data.code.trim().split('#').pop().trim().toUpperCase()
   if(!/^[A-Z2-9]{10}$/.test(data.code))return notice('Confira o código de 10 caracteres do grupo.')
   data.name=data.name||localStorage[nameKey()]||'Músico'
  }
  if(action==='publish'){
   if(room.music&&!confirm('Substituir o repertório atual para todos?'))return
   const l=L[+data.list]
   return shareList(l)
  }
  if(action==='edit'){if(+f.dataset.version!==room.version)return notice('O grupo mudou. Volte e confira a versão mais recente.');data.index=active}
  request(action,data)
 }
 function repertoire(){
  if(!manager()||screen!=='read'||!room.music||find('jumpList'))return
  const dialog=document.createElement('dialog')
  dialog.id='jumpList'
  dialog.setAttribute('aria-labelledby','jumpTitle')
  dialog.innerHTML=`<div class="jumpHead"><h3 id="jumpTitle">Repertório</h3><button aria-label="Fechar" data-action="dismiss">×</button></div>
  <p>${follow?'Escolha a música que o grupo vai acompanhar.':'Pausado. A escolha muda só a sua tela.'}</p>
  <div class="jumpRows">${room.music.songs.map((song,i)=>`<button data-action="read:${i}" aria-current="${i===active}"><span>${i+1}</span><span><small>${escape(song.moment)}</small>${escape(song.t)}</span>${i===active?'<b>Agora</b>':''}</button>`).join('')}</div>`
  root().append(dialog)
  dialog.onclose=()=>dialog.remove()
  dialog.onclick=e=>{if(e.target===dialog && (e.clientY<dialog.getBoundingClientRect().top||e.clientY>dialog.getBoundingClientRect().bottom))dialog.remove()}
  if(dialog.showModal)dialog.showModal();else dialog.open=true
  dialog.querySelector('[aria-current=true]').scrollIntoView?.({block:'nearest'})
 }
 function click(e){
  const btn=e.target.closest('[data-action]')
  if(!btn||busy)return
  const [a,id]=btn.dataset.action.split(':')
  if(a==='home')return home()
  if(a==='join'||a==='create')return form(a)
  if(a==='open')return request('get',{code:id})
  if(!room)return
  if(a==='room'){if(screen==='edit')follow=resumeFollow;return drawRoom()}
  if(a==='invite')return invite()
  if(a==='share'){
   const text='MissaCifras · '+room.title+'\nSolicite entrada com o código '+room.code+' ou abra '+entry+'#'+room.code
   if(mobile)return Android.share(text)
   if(navigator.share)return navigator.share({text}).catch(()=>{})
   return navigator.clipboard.writeText(text).then(()=>notice('Convite copiado.'))
  }
  if(a==='publish')return publish()
  if(a==='repertoire')return repertoire()
  if(a==='dismiss')return find('jumpList')?.remove()
  if(a==='read'||a==='next'||a==='prev'){
   const index=a==='read'?+id:active+(a==='next'?1:-1)
   if(!room.music?.songs[index])return
   find('jumpList')?.remove()
   if(manager()&&(follow||screen!=='read')){
    if(index!==room.music.index)return request('select',{index})
    follow=true
    if(screen==='read'&&index===active)return
   }else follow=false
   active=index;return read()
  }
  if(a==='follow'||a==='pause'){follow=a==='follow';if(follow)active=localIndex??room.music.index;return read()}
  if(a==='edit'){
   if(!canEdit())return
   screen='edit';resumeFollow=follow;follow=false
   return render(button('room','‹ Voltar')+`<form class="gcard" data-form="edit" data-version="${room.version}"><h3>Editar a cópia do grupo</h3><textarea name="c" rows="14" required maxlength="80000">${escape(room.music.songs[active].c)}</textarea><p>A edição não altera a biblioteca pessoal nem renova o prazo.</p><button class="primary">Aplicar ao grupo</button></form>`)
  }
  if(['remove','destroy','leave','clear'].includes(a)&&!confirm('Confirmar a ação “'+btn.textContent+'”?'))return
  if(a==='leader'&&!confirm('Conceder a coordenação? Essa pessoa poderá aprovar músicos, editar o repertório e conduzir a apresentação.'))return
  if(['member','leader'].includes(a))return request('role',{role:a,id})
  request(a,{id})
 }
 function back(){const join=root()?.querySelector(".joinGroup[open]");if(join){join.open=false;return true}if(find("jumpList")){find("jumpList").remove();return true}if(!root())return false;if(busy&&screen==='publish')home();else if(room&&screen!=='room'){if(screen==='edit')follow=resumeFollow;drawRoom()}else if(room||find('groupForm')?.children.length)home();else return false;return true}
 window.addEventListener('pageshow',e=>{if(e.persisted&&room)request('get')})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room){tick();request('get')}})
 return {home,back,stop,btStatus,btSong}
})()
