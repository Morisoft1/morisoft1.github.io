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
  render(`<section class="groupIntro"><small>MINISTÉRIO DE MÚSICA</small><h2>Toquem juntos</h2><p>Ensaiem desde a publicação até o fim do dia da missa. Cada músico entra após aprovação.</p>
  <div class="groupBtns">${mobile?button('create','Criar grupo','gold'):''}${button('join','Entrar com código')}</div></section>
  <div id="googlePanel"></div><div id="groupForm"></div>
  ${rooms.length?'<h3>Meus grupos</h3>'+rooms.map(([k,r])=>`<button class="groupLink" data-action="open:${k}"><span>${escape(r.title)}<small>${roles[r.role]||''}</small></span> ›</button>`).join(''):''}
  <p class="ghint">Seus grupos estão vinculados à conta Google.</p>`)
  if(!mobile)GroupLogin.mount(code)
  if(code){
   const known=recent()[code]
   notice(known?'Abrindo grupo…':'Enviando pedido de entrada…')
   request('join',{code,name:localStorage[nameKey()]||'Músico'})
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
    if(replaced||action==='select'||prior.role!==room.role||prior?.music?.index!==room.music.index||prior?.music?.songs[active]?.c!==room.music.songs[active]?.c)read()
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
   ${m.songs.map((s,i)=>`<button data-action="read:${i}" class="groupLink ${i===m.index?'liveSong':''}"><span><small>${i===m.index?'Agora · ':''}${escape(s.moment)}${s.pages?' · Partitura':''}</small>${escape(s.t)}</span> ›</button>`).join('')}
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
 async function pageAPI(action,data){
  const res=await fetch(host+'/api/groups',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000),headers:{'Content-Type':'application/json',Authorization:'Bearer '+account()},body:JSON.stringify({action,code:room.code,...data})})
  const result=await res.json()
  if(!res.ok)throw Error(result.error||'Falha ao acessar partitura.')
  return result
 }
 async function shareList(list,include,form){
  if(busy)return
  const massDate=list.m===0?'':list.date||''
  const offset=massDate?new Date(massDate+'T00:00:00').getTimezoneOffset():0
  const gen=epoch,version=room.version,batch=crypto.randomUUID().replaceAll('-',''),songs=[]
  let page=0
  const valid=()=>gen===epoch&&form.isConnected&&room?.version===version&&manager()
  busy=true;const uploadSeq=++sequence;clearTimeout(poll)
  try{
   for(const [i,moment] of list.items){
    const s=S[i]
    if(!s||s.deleted)continue
    const c=(s.c||'').split('\n').map(line=>shiftLine(line,s.shift||0)).join('\n')
    let pages=0
    if(include&&s.score?.id){
     const file=await scoreStore('get',s.score.id)
     if(!file)throw Error('Partitura indisponível em '+s.t)
     const pdf=file.type==='application/pdf'?await pdfScore(file):null
     try{
      pages=pdf?.numPages||1
      if(page+pages>120)throw Error('O limite é de 120 páginas por repertório.')
      for(let n=1;n<=pages;n++){
       if(!valid())return
       notice('Preparando '+s.t+' · página '+n+' de '+pages)
       const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
       if(pdf){
        const p=await pdf.getPage(n),unit=p.getViewport({scale:1}),viewport=p.getViewport({scale:2400/Math.max(unit.width,unit.height)})
        canvas.width=viewport.width;canvas.height=viewport.height
        await p.render({canvasContext:ctx,viewport}).promise;p.cleanup()
       }else{
        const image=await createImageBitmap(file),scale=Math.min(1,2400/Math.max(image.width,image.height))
        canvas.width=image.width*scale;canvas.height=image.height*scale
        ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
        ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close()
       }
       let jpeg
       for(const quality of [.94,.85,.74,.62]){
        jpeg=canvas.toDataURL('image/jpeg',quality).split(',')[1]
        if(jpeg?.length<=900000)break
       }
       canvas.width=0
       if(!jpeg||jpeg.length>900000)throw Error('Página grande demais em '+s.t+'. Reduza a imagem ou desmarque as partituras.')
       if(!valid())return
       await pageAPI('upload',{batch,page:page++,jpeg})
      }
     }finally{await pdf?.destroy()}
    }
    if(pages||c.trim())songs.push({t:s.t,a:s.a,moment,c,pages})
   }
   if(!valid())return
   busy=false
   return request('publish',{title:list.t,songs,batch,massDate,offset})
  }catch(e){if(valid())notice('Publicação interrompida. '+e.message)}
  finally{if(gen===epoch&&busy&&screen==='publish'&&sequence===uploadSeq){busy=false;schedule()}}
 }
 let preferSheet=false,resumeFollow=false
 async function sheet(n=0){
  const paper=find('groupPaper'),s=room.music.songs[active]
  if(!paper||!s.pages)return
  paper.innerHTML='<div class="groupBtns">'+(n?button('sheetPage:'+(n-1),'‹ Página'):'')+'<span>'+(n+1)+' / '+s.pages+'</span>'+(n+1<s.pages?button('sheetPage:'+(n+1),'Página ›'):'')+button('smaller','−')+button('larger','+')+'</div><div class="pageWindow">Carregando partitura…</div>'
  const area=paper.lastElementChild
  try{
   const result=await pageAPI('sheet',{batch:room.music.batch,index:active,page:n})
   if(!area.isConnected||Date.now()>=deadline)return
   const img=new Image()
   img.alt=s.t+' · página '+(n+1);img.draggable=false;img.style.width='100%'
   img.src='data:image/jpeg;base64,'+result.jpeg
   img.ondblclick=()=>img.style.width=img.style.width==='100%'?'200%':'100%'
   area.replaceChildren(img)
  }catch{if(area.isConnected)area.innerHTML=button('sheetPage:'+n,'Tentar abrir novamente')}
 }
 function publish(){
  screen='publish'
  render(button('room','‹ Voltar')+`<form class="gcard" data-form="publish"><h3>Compartilhar repertório</h3><label>Repertório<select name="list">${L.map((l,i)=>'<option value="'+i+'">'+escape(l.t)+'</option>').join('')}</select></label><p id="selection"></p><label><input type="checkbox" name="sheets" style="width:auto"> Incluir partituras (até 120 páginas)</label><p>As páginas serão enviadas como imagens. Gravações e anotações do aplicativo ficam no aparelho.</p><button class="primary">Compartilhar no grupo</button></form>`)
  const sel=root().querySelector('select')
  const sheets=root().querySelector('[name=sheets]');sheets.onchange=sel.onchange=()=>{
   const list=L[+sel.value],songs=(list?.items||[]).filter(([i])=>S[i]&&!S[i].deleted&&(S[i].c?.trim()||sheets.checked&&S[i].score?.id))
   find('selection').textContent=L.length?songs.length+' de '+list.items.length+' músicas para compartilhar.':'Crie primeiro uma lista na aba Repertórios.'
   if(list)find('selection').textContent+=list.date&&list.m!==0?' Disponível desde agora até o fim de '+list.date.split('-').reverse().join('/')+'.':' Disponível por 24 horas após a publicação.'
   root().querySelector('form button').disabled=!songs.length
  };sel.onchange()
 }
 function read(){
  connectNearby()
  screen='read';schedule()
  const m=room.music,s=m.songs[active],live=manager()&&follow
  const paper=s.pages&&(preferSheet||!s.c.trim())
  const lines=s.c.split('\n').map(line=>{
   const test=line.trim().replace(/^\[[^\]]+\]\s*/,'')
   return test&&test.split(/\s+/).every(t=>/^[A-G][#b]?(?:m|maj|dim|sus|add|M|[\d()+#b-])*(?:\/[A-G][#b]?)?$/.test(t))?'<b>'+escape(line)+'</b>':escape(line)
  })
  render(`<div class="groupBtns groupActions">${button('room','‹ Grupo')}${canEdit()?button('edit','Editar cifra','primary'):''}<small id="groupExpiry"></small></div>
  <h2>${escape(s.t)}</h2><p>${escape(s.moment)} · ${escape(s.a)}</p>
  <div class="groupBtns">${follow?button('pause',live?'Conduzindo · Pausar':'Seguindo · Pausar'):button('follow','Acompanhar')}${manager()&&!follow?button('lead','Mostrar a todos','primary'):''}</div>
  ${s.pages&&s.c.trim()?button('toggleSheet',paper?'Ver cifra':'Ver partitura'):''}
  ${paper?'<section id="groupPaper"></section>':'<pre class="groupChart">'+lines.join('\n')+'</pre>'}
  <div class="groupBtns groupStep">${active?button('prev','‹ Anterior'):''}<span>${active+1} / ${m.songs.length}</span>${active<m.songs.length-1?button('next','Próxima ›'):''}</div>`)
  if(paper)sheet()
  tick();scrollTo(0,0)
 }
 function submit(e){
  e.preventDefault()
  const f=e.target,data=Object.fromEntries(new FormData(f)),action=f.dataset.form
  if(action==='join')data.code=data.code.trim().split('#').pop().toUpperCase()
  if(action==='publish'){
   if(room.music&&!confirm('Substituir o repertório atual para todos?'))return
   const l=L[+data.list]
   return shareList(l,!!data.sheets,f)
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
  if(a==='room'){if(screen==='edit')follow=resumeFollow;return drawRoom()}
  if(a==='toggleSheet'){preferSheet=!preferSheet;return read()}
  if(a==='sheetPage')return sheet(+id)
  if(a==='larger'||a==='smaller'){
   const img=root().querySelector('.pageWindow img')
   if(img)img.style.width=Math.max(100,Math.min(500,parseInt(img.style.width)+(a==='larger'?50:-50)))+'%'
   return
  }
  if(a==='invite')return invite()
  if(a==='share'){
   const text='MissaCifras · '+room.title+'\nSolicite entrada com o código '+room.code+' ou abra '+entry+'#'+room.code
   if(mobile)return Android.share(text)
   if(navigator.share)return navigator.share({text}).catch(()=>{})
   return navigator.clipboard.writeText(text).then(()=>notice('Convite copiado.'))
  }
  if(a==='publish')return publish()
  if(a==='read'||a==='follow'||a==='pause'){follow=a==='follow';active=a==='read'?+id:follow?(localIndex??room.music.index):active;return read()}
  if(a==='next'||a==='prev'||a==='lead'){
   const index=active+(a==='next'?1:a==='prev'?-1:0)
   if(a==='lead'||follow&&manager()){follow=true;return request('select',{index})}
   follow=false;active=index;return read()
  }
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
 function back(){if(!root())return false;if(busy&&screen==='publish')home();else if(room&&screen!=='room'){if(screen==='edit')follow=resumeFollow;drawRoom()}else if(room||find('groupForm')?.children.length)home();else return false;return true}
 window.addEventListener('pageshow',e=>{if(e.persisted&&room)request('get')})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room){tick();request('get')}})
 return {home,back,stop,btStatus,btSong}
})()
