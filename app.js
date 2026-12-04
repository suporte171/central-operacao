const KEY='central-ops-v1',$=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-3);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const p2=n=>String(n).padStart(2,'0'),dstr=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),today=()=>dstr(new Date());
const ftm=ms=>{const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600);return(h?h+':':'')+p2(Math.floor(s%3600/60))+':'+p2(s%60)};
const fdur=ms=>{const m=Math.round(ms/60000),h=Math.floor(m/60);return h?h+'h '+p2(m%60)+'min':m+' min'};
const fdt=i=>new Date(i).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const fdate=d=>d?d.split('-').reverse().join('/'):'';
const dif=d=>Math.max(0,Math.round((new Date(today()+'T12:00')-new Date(d+'T12:00'))/864e5));
const ago=n=>n==0?'hoje':n==1?'há 1 dia':'há '+n+' dias';
let S,ui={tab:'home',cur:null,cfg:null},tt;

function seed(){return{types:[
{id:uid(),name:'Atendimento padrão',cat:'Geral',on:true,steps:['Identificar o pedido','Confirmar os dados do cliente','Executar o procedimento','Validar com o cliente','Registrar observações'],msgs:[{id:uid(),cat:'Início',text:'Olá! Já estou verificando sua solicitação.'},{id:uid(),cat:'Encerramento',text:'Tudo resolvido! Posso ajudar em mais alguma coisa?'}]},
{id:uid(),name:'Equipamento em assistência',cat:'Equipamentos',on:true,steps:['Receber e identificar o equipamento','Registrar o defeito relatado','Informar o prazo estimado'],msgs:[{id:uid(),cat:'Orientação',text:'Seu equipamento foi recebido e está em análise. Avisaremos assim que houver novidades.'}]}],sessions:[],tasks:[],equips:[]}}
function fill(){['types','sessions','tasks','equips'].forEach(k=>S[k]=S[k]||[])}
function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}if(!S||!Array.isArray(S.types))S=seed();fill()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Não foi possível salvar neste navegador')}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),1800)}
function copy(t){const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();toast(ok?'Copiado':'Não foi possível copiar')};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast('Copiado'),fb);else fb()}
const close=()=>{const m=$('#modal');m.hidden=true;m.innerHTML=''};
function modal(title,fields,vals,onSave,onDel){
 const m=$('#modal');vals=vals||{};
 m.innerHTML=`<div class="box"><h3>${title}</h3>${fields.map(f=>`<label>${f.l}${f.t=='sel'?`<select name="${f.k}">${f.o.map(o=>`<option ${vals[f.k]==o?'selected':''}>${o}</option>`).join('')}</select>`:f.t=='ta'?`<textarea name="${f.k}" rows="3">${esc(vals[f.k])}</textarea>`:`<input name="${f.k}" type="${f.t||'text'}" value="${esc(vals[f.k])}">`}</label>`).join('')}<div class="row"><button class="btn pri" id="ms">Salvar</button><button class="btn" id="mc">Cancelar</button>${onDel?'<button class="btn dng" id="md" style="margin-left:auto">Excluir</button>':''}</div></div>`;
 m.hidden=false;const f=m.querySelector('input,textarea');if(f)f.focus();
 $('#mc').onclick=close;
 $('#ms').onclick=()=>{const v={};fields.forEach(x=>v[x.k]=m.querySelector('[name='+x.k+']').value);const r=onSave(v);if(r){toast(r);return}save();close();render()};
 if(onDel)$('#md').onclick=()=>ask('Excluir este item?',()=>{onDel();save();close();render();toast('Excluído')})}
function ask(msg,yes){const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="box"><p>${esc(msg)}</p><div class="row"><button class="btn pri" id="ay">Confirmar</button><button class="btn" id="an">Cancelar</button></div></div>`;$('#an').onclick=close;$('#ay').onclick=yes}
function render(){const y=scrollY;document.querySelectorAll('.nb').forEach(b=>b.classList.toggle('on',b.dataset.t==ui.tab));$('#app').innerHTML={
 home:vHome,
 at:vAt,
 tk:vTk,
 eq:vEq,
 hi:vHi,
 cf:vCf
}[ui.tab]();scrollTo(0,y)}

/* Tela inicial - Dashboard */

function vHome(){
 const abertas=S.sessions.filter(s=>!s.end);
 const pendentes=S.tasks.filter(t=>t.status!=='done');
 const assistencia=S.equips.filter(e=>!e.end&&e.kind==='Assistência');
 const atrasadas=pendentes.filter(t=>t.due&&t.due<today());

 const data=new Date().toLocaleDateString('pt-BR',{
  weekday:'long',
  day:'2-digit',
  month:'long'
 });

 return `
 <style>
  .dashboard{
   width:100%;
   padding:4px 0 12px;
  }

  .dash-welcome{
   margin-bottom:30px;
  }

  .dash-welcome h1{
   font-size:23px;
   margin:0 0 5px;
  }

  .dash-welcome p{
   margin:0;
   color:var(--muted, #718096);
   font-size:13px;
  }

  .dash-section{
   margin-bottom:28px;
  }

  .dash-section h2{
   margin:0;
   font-size:16px;
  }

  .dash-cards{
   margin-top:18px;
   gap:12px;
  }

  .dash-card{
   padding:13px 16px;
   min-height:100px;
  }

  .dash-number{
   font-size:26px;
   font-weight:700;
   margin:7px 0 2px;
  }

  .dash-card p{
   margin:0;
  }

  .dash-columns{
   display:grid;
   grid-template-columns:1fr 1fr;
   gap:18px;
   align-items:start;
  }

  .dash-heading{
   display:flex;
   align-items:center;
   justify-content:space-between;
   gap:8px;
   margin-bottom:12px;
  }

  .dash-content{
   padding:12px 15px;
   min-height:76px;
  }

  .dash-list-item{
   display:flex;
   align-items:center;
   justify-content:space-between;
   gap:10px;
   padding:9px 0;
   border-bottom:1px solid var(--border, #e5eaf0);
  }

  .dash-list-item:last-child{
   border-bottom:0;
  }

  @media(max-width:700px){
   .dash-columns{
    grid-template-columns:1fr;
   }
   .dash-cards{
    grid-template-columns:1fr;
   }
  }
 </style>

 <div class="dashboard">

  <div class="dash-welcome">
   <h1>Olá, Duda! 👋</h1>
   <p>Bem-vinda à Central de Operações · ${data}</p>
  </div>

  <section class="dash-section">
   <h2>Visão geral</h2>

   <div class="g3 dash-cards">

    <div class="card dash-card" data-a="go" data-t="at">
     <div class="dash-card-top">
      <span>📋 Operações</span>
     </div>
     <div class="dash-number">${abertas.length}</div>
     <p class="mut sm">Em aberto</p>
    </div>

    <div class="card dash-card" data-a="go" data-t="tk">
     <div class="dash-card-top">
      <span>✅ Tarefas</span>
     </div>
     <div class="dash-number">${pendentes.length}</div>
     <p class="mut sm">${atrasadas.length} atrasada(s)</p>
    </div>

    <div class="card dash-card" data-a="go" data-t="eq">
     <div class="dash-card-top">
      <span>🖥️ Equipamentos</span>
     </div>
     <div class="dash-number">${assistencia.length}</div>
     <p class="mut sm">Em assistência</p>
    </div>

   </div>
  </section>

  <div class="dash-columns">

   <section>
    <div class="dash-heading">
     <h2>Atividades em andamento</h2>
     <button class="btn sm" data-a="go" data-t="at">
      Ver todas →
     </button>
    </div>

    <div class="card dash-content">
     ${abertas.length?
      abertas.slice(0,4).map(s=>`
       <div class="dash-list-item">
        <div>
         <b>${esc(s.typeName)}</b>
         <div class="mut sm">Iniciada em ${fdt(s.start)}</div>
        </div>
        <button class="btn sm" data-a="openSession" data-id="${s.id}">
         Abrir
        </button>
       </div>
      `).join('')
      :
      '<p class="mut sm">Nenhuma operação em andamento.</p>'
     }
    </div>
   </section>

   <section>
    <div class="dash-heading">
     <h2>Tarefas pendentes</h2>
     <button class="btn sm" data-a="go" data-t="tk">
      Ver tarefas →
     </button>
    </div>

    <div class="card dash-content">
     ${pendentes.length?
      pendentes.slice().sort((a,b)=>
       (PW[a.pri]??1)-(PW[b.pri]??1)
      ).slice(0,4).map(t=>`
       <div class="dash-list-item">
        <div>
         <b>${esc(t.title)}</b>
         <div class="mut sm">
          ${t.due?'Prazo: '+fdate(t.due):'Sem prazo'}
         </div>
        </div>
        <span class="badge">${esc(t.pri||'Média')}</span>
       </div>
      `).join('')
      :
      '<p class="mut sm">Nenhuma tarefa pendente. Tudo em dia! 🎉</p>'
     }
    </div>
   </section>

  </div>

 </div>`;
}


/* Atendimentos */
function vAt(){
 const types=S.types.filter(t=>t.on!==false),cats=[...new Set(types.map(t=>t.cat||'Geral'))],open=S.sessions.filter(s=>!s.end);
 let h='<div class="card"><h2>Nova operação</h2>'+(types.length?cats.map(c=>`<div class="mut cl">${esc(c)}</div><div class="chips">${types.filter(t=>(t.cat||'Geral')==c).map(t=>`<button class="btn" data-a="start" data-id="${t.id}">${esc(t.name)}</button>`).join('')}</div>`).join(''):'<p class="mut">Nenhum tipo ativo. Crie um em Procedimentos.</p>')+'</div>';
 if(!open.length)return h+'<p class="mut">Nenhum atendimento aberto. Escolha um tipo acima para começar.</p>';
 if(!open.find(s=>s.id==ui.cur))ui.cur=open[0].id;
 h+='<div class="tabs">'+open.map(s=>`<button class="st ${s.id==ui.cur?'on':''}" data-a="sel" data-id="${s.id}">${esc(s.typeName)} <small>${s.checks.filter(c=>c.d).length}/${s.checks.length}</small></button>`).join('')+'</div>';
 const s=open.find(x=>x.id==ui.cur),ty=S.types.find(t=>t.id==s.typeId),n=s.checks.length,dn=s.checks.filter(c=>c.d).length;
 h+=`<div class="sh"><b>${esc(s.typeName)}</b><span class="mut sm">${s.id}</span><span class="mut sm">Início ${fdt(s.start)}</span><span class="tm" id="tm" data-s="${s.start}">${ftm(Date.now()-new Date(s.start))}</span><button class="btn pri" data-a="fin">Finalizar</button></div>`;
 h+=`<div class="grid2"><div class="card"><h3>Checklist <small class="mut">${dn} de ${n}</small></h3><div class="bar"><i style="width:${n?dn/n*100:0}%"></i></div>${s.checks.map((c,i)=>`<label class="ck ${c.d?'d':''}"><input type="checkbox" data-c="chk" data-i="${i}" ${c.d?'checked':''}><span>${esc(c.t)}</span></label>`).join('')||'<p class="mut">Sem etapas neste tipo.</p>'}<label style="margin-top:14px">Anotações<textarea data-c="notes" rows="4" placeholder="Anotações livres">${esc(s.notes)}</textarea></label></div>`;
 const ms=ty?ty.msgs:[],mc=[...new Set(ms.map(m=>m.cat||'Geral'))];
 h+=`<div class="card"><h3>Mensagens prontas</h3>${mc.map(c=>`<div class="mut cl">${esc(c)}</div>`+ms.filter(m=>(m.cat||'Geral')==c).map(m=>`<div class="msg"><p>${esc(m.text)}</p><button class="btn sm" data-a="copy" data-id="${m.id}">Copiar</button></div>`).join('')).join('')||'<p class="mut">Sem mensagens. Adicione em Procedimentos.</p>'}</div></div>`;
 return h}

/* Tarefas */
const ST=[['todo','A fazer'],['doing','Em andamento'],['done','Concluído']],PW={Alta:0,'Média':1,Baixa:2};
function taskGroup(t){return t.rec==='Diária'?'daily':t.rec==='Mensal'?'monthly':'day'}
function vTk(){
 const t0=today();
 const groups=[
  {id:'daily',title:'↻ Atividades diárias',desc:'Rotinas que se repetem todos os dias'},
  {id:'monthly',title:'📅 Atividades mensais',desc:'Rotinas programadas para cada mês'},
  {id:'day',title:'☀️ Atividades do dia',desc:'Tarefas avulsas, sem recorrência'}
 ];
 let h='<div class="qa"><input id="qt" placeholder="Nova atividade do dia: digite e pressione Enter"><button class="btn" data-a="ntk">Com detalhes</button></div>';
 groups.forEach(g=>{
  let items=S.tasks.filter(t=>taskGroup(t)===g.id&&t.status!=='done'&&(!(g.id==='daily'||g.id==='monthly')||!t.due||t.due<=t0));
  const total=items.length;
  h+=`<section class="task-section"><div class="task-section-head"><div><h2>${g.title}</h2><p class="mut sm">${g.desc}</p></div><span class="badge">${total} pendente(s)</span></div><div class="kan">`;
  ST.filter(x=>x[0]!=='done').forEach(([k,l])=>{
   const L=items.filter(t=>t.status===k).sort((a,b)=>PW[a.pri]-PW[b.pri]||(a.due||'9').localeCompare(b.due||'9'));
   h+=`<div class="col" data-col="${k}" data-group="${g.id}"><h3>${l} <small class="mut">${L.length}</small></h3>`+L.map(t=>{
    const od=t.due&&t.due<t0;
    return `<div class="tk p${PW[t.pri]}" draggable="true" data-drag="${t.id}"><div class="tt">${esc(t.title)}</div>${t.notes?`<div class="mut sm">${esc(t.notes)}</div>`:''}<div class="meta"><span>${t.pri||'Média'}</span>${t.due?`<span class="${od?'od':''}">${od?'Pendente desde ':''}${fdate(t.due)}</span>`:''}${t.rec&&t.rec!=='Nenhuma'?`<span>${t.rec}</span>`:''}</div><div class="row"><button class="btn sm" data-a="mv" data-id="${t.id}" data-d="-1" aria-label="Mover para trás">◀</button><button class="btn sm" data-a="mv" data-id="${t.id}" data-d="1" aria-label="Mover para frente">▶</button><button class="btn sm" data-a="etk" data-id="${t.id}">Editar</button><button class="btn sm pri" data-a="completeTask" data-id="${t.id}">Concluir</button></div></div>`
   }).join('')+'</div>';
  });
  h+='</div></section>';
 });
 return h;
}
function addRec(d,r){
 const x=new Date((d||today())+'T12:00:00');
 if(r==='Diária')x.setDate(x.getDate()+1);
 else if(r==='Semanal')x.setDate(x.getDate()+7);
 else if(r==='Mensal')x.setMonth(x.getMonth()+1);
 return dstr(x);
}
function moveTask(id,st){
 const t=S.tasks.find(x=>x.id==id);if(!t||t.status===st)return;
 t.status=st;
 if(st==='done'){
  t.done=new Date().toISOString();
  if(t.rec&&t.rec!=='Nenhuma'&&!t.next){
   const n={...t,id:uid(),status:'todo',created:new Date().toISOString(),done:null,next:null,due:addRec(t.due||today(),t.rec)};
   t.next=n.id;S.tasks.push(n);
   toast('Concluída. Próxima ocorrência prevista para '+fdate(n.due));
  }else toast('Tarefa concluída');
 }else t.done=null;
 save();render();
}
function taskModal(t){
 const n=!t;
 modal(n?'Nova atividade':'Editar atividade',[{k:'title',l:'Título'},{k:'pri',l:'Prioridade',t:'sel',o:['Baixa','Média','Alta']},{k:'rec',l:'Categoria / repetição',t:'sel',o:['Nenhuma','Diária','Semanal','Mensal']},{k:'due',l:'Data inicial / vencimento',t:'date'},{k:'notes',l:'Anotações',t:'ta'}],t||{pri:'Média',rec:'Nenhuma',due:today()},v=>{
  if(!v.title.trim())return 'Informe o título';
  if(v.rec!=='Nenhuma'&&!v.due)v.due=today();
  if(n)S.tasks.push({id:uid(),status:'todo',created:new Date().toISOString(),done:null,...v});
  else {Object.assign(t,v);if(t.rec!=='Nenhuma'&&!t.due)t.due=today();}
 },t&&(()=>{S.tasks=S.tasks.filter(x=>x!==t)}));
}

/* Equipamentos */
const ES=['Em aberto','Em análise','Aguardando peça','Pronto para retirada','Emprestado','Finalizado'];
function vEq(){
 const o=S.equips.filter(e=>!e.end).sort((a,b)=>a.date.localeCompare(b.date)),c=S.equips.filter(e=>e.end).sort((a,b)=>b.end.localeCompare(a.end));
 const row=e=>`<div class="eq"><div><b>${esc(e.name)}</b> <span class="badge">${e.kind}</span><div class="mut sm">${[e.model,e.ident].filter(Boolean).map(esc).join(' / ')}</div>${e.notes?`<div class="mut sm">${esc(e.notes)}</div>`:''}</div><div class="sm">${e.kind=='Empréstimo'?'Saída':'Entrada'} ${fdate(e.date)}${e.end?', '+(e.kind=='Empréstimo'?'devolvido':'concluído')+' '+fdate(e.end):', '+ago(dif(e.date))}</div><div class="row">${e.end?'':`<select data-c="estat" data-id="${e.id}" aria-label="Status">${ES.map(s=>`<option ${s==e.status?'selected':''}>${s}</option>`).join('')}</select><button class="btn sm pri" data-a="fe" data-id="${e.id}">Finalizar</button>`}<button class="btn sm" data-a="ee" data-id="${e.id}">Editar</button></div></div>`;
 return `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Em aberto <small class="mut">${o.length}</small></h2><button class="btn pri" data-a="ne">Novo equipamento</button></div>${o.map(row).join('')||'<p class="mut">Nada em aberto.</p>'}</div>${c.length?`<div class="card"><details><summary>Finalizados (${c.length})</summary>${c.map(row).join('')}</details></div>`:''}`}
function eqModal(e){
 const n=!e;
 modal(n?'Novo equipamento':'Editar equipamento',[{k:'name',l:'Nome ou descrição'},{k:'model',l:'Modelo'},{k:'ident',l:'Identificação (série, patrimônio)'},{k:'kind',l:'Tipo',t:'sel',o:['Assistência','Empréstimo']},{k:'date',l:'Data de entrada ou saída',t:'date'},{k:'status',l:'Status',t:'sel',o:ES},{k:'end',l:'Data de devolução ou conclusão',t:'date'},{k:'notes',l:'Anotações',t:'ta'}],e||{kind:'Assistência',date:today(),status:'Em aberto'},v=>{
  if(!v.name.trim())return 'Informe o nome';
  if(!v.date)v.date=today();
  if(v.end)v.status='Finalizado';
  else if(v.status=='Finalizado')v.end=today();
  if(n)S.equips.push({id:uid(),...v});else Object.assign(e,v)
 },e&&(()=>{S.equips=S.equips.filter(x=>x!=e)}))
}

/* Histórico e métricas */
function vHi(){
 const fin=S.sessions.filter(s=>s.end).sort((a,b)=>b.end.localeCompare(a.end)),by={},t0=today();
 fin.forEach(s=>(by[s.typeName]=by[s.typeName]||[]).push(new Date(s.end)-new Date(s.start)));
 const done=S.tasks.filter(t=>t.status=='done'),pend=S.tasks.filter(t=>t.status!='done'),od=pend.filter(t=>t.due&&t.due<t0);
 const eo=S.equips.filter(e=>!e.end),ea=eo.filter(e=>e.kind!='Empréstimo'),el=eo.filter(e=>e.kind=='Empréstimo'),old=eo.slice().sort((a,b)=>a.date.localeCompare(b.date))[0];
 let h=`<div class="g3"><div class="card"><h3>Atendimentos</h3><p>${fin.length} finalizados</p>${Object.keys(by).length?`<table><tr><th>Tipo</th><th>Qtd</th><th>Tempo médio</th></tr>${Object.keys(by).map(k=>`<tr><td>${esc(k)}</td><td>${by[k].length}</td><td>${fdur(by[k].reduce((a,b)=>a+b,0)/by[k].length)}</td></tr>`).join('')}</table>`:'<p class="mut">Sem dados ainda.</p>'}</div>
 <div class="card"><h3>Tarefas</h3><p>${done.length} concluídas<br>${pend.length} pendentes<br><span class="${od.length?'od':''}">${od.length} atrasadas</span></p></div>
 <div class="card"><h3>Equipamentos</h3><p>${ea.length} em assistência<br>${el.length} emprestados${old?`<br>Mais antigo em aberto: ${esc(old.name)}, ${ago(dif(old.date)).replace('há ','')}`:''}</p></div></div>`;
h+=`<div class="card">
<h3>Atendimentos finalizados</h3>

${fin.map(s=>`
<details>
    <summary>
        ${esc(s.typeName)}
        <span class="mut sm">
        ${fdt(s.start)} até ${fdt(s.end)},
        ${fdur(new Date(s.end)-new Date(s.start))},
        ${s.checks.filter(c=>c.d).length}/${s.checks.length} etapas
        </span>
    </summary>

    <div class="sm mut">${s.id}</div>

    ${s.checks.map(c=>`
        <div>${c.d?'✓':'○'} ${esc(c.t)}</div>
    `).join('')}

    ${s.notes?`<p style="white-space:pre-wrap">${esc(s.notes)}</p>`:''}

    <div class="row" style="justify-content:flex-end;margin-top:10px">
        <button class="btn sm dng"
        data-a="delSession"
        data-id="${s.id}">
        Excluir atendimento
        </button>
    </div>
</details>
`).join('')||'<p class="mut">Nenhum atendimento finalizado.</p>'}
</div>`;
 h+=`<div class="card"><h3>Tarefas concluídas</h3>${done.sort((a,b)=>b.done.localeCompare(a.done)).slice(0,20).map(t=>`<div class="sm" style="padding:4px 0">${esc(t.title)} <span class="mut">concluída em ${fdate(dstr(new Date(t.done)))}</span></div>`).join('')||'<p class="mut">Nenhuma ainda.</p>'}</div>`;
 return h
}

/* Procedimentos */
const T=()=>S.types.find(x=>x.id==ui.cfg);
function vCf(){
 const t=T();let h='<div class="cfg"><div class="card"><button class="btn pri" data-a="nt" style="margin-bottom:8px">Novo tipo</button>'+S.types.map(x=>`<button class="li ${x.id==ui.cfg?'on':''}" data-a="ct" data-id="${x.id}"><span>${esc(x.name)}</span><small class="mut">${esc(x.cat||'Geral')}${x.on===false?' (inativo)':''}</small></button>`).join('')+'</div>';
 if(!t)return h+'<div class="card mut">Selecione ou crie um tipo de atendimento.</div></div>';
 const cats=[...new Set(S.types.map(x=>x.cat).concat(t.msgs.map(m=>m.cat)).filter(Boolean))];
 h+=`<div><datalist id="cats">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist><div class="card"><div class="rw"><input data-c="tn" value="${esc(t.name)}" aria-label="Nome"><input data-c="tc" list="cats" value="${esc(t.cat||'')}" placeholder="Categoria" aria-label="Categoria"></div><div class="row"><label class="fl"><input type="checkbox" data-c="ta" style="width:auto" ${t.on!==false?'checked':''}> Ativo (aparece na central)</label><button class="btn dng sm" data-a="dt" style="margin-left:auto">Excluir tipo</button></div></div>
 <div class="card"><h3>Checklist</h3>${t.steps.map((s,i)=>`<div class="rw"><input data-c="sv" data-i="${i}" value="${esc(s)}" aria-label="Etapa"><button class="btn sm" data-a="sm" data-i="${i}" data-d="-1" aria-label="Subir">↑</button><button class="btn sm" data-a="sm" data-i="${i}" data-d="1" aria-label="Descer">↓</button><button class="btn sm dng" data-a="ds" data-i="${i}" aria-label="Excluir">✕</button></div>`).join('')}<div class="rw"><input id="ns" placeholder="Nova etapa"><button class="btn" data-a="as">Adicionar</button></div></div>
 <div class="card"><h3>Mensagens prontas</h3>${t.msgs.map((m,i)=>`<div class="mb"><input data-c="mc" data-i="${i}" list="cats" value="${esc(m.cat||'')}" placeholder="Categoria"><textarea data-c="mt" data-i="${i}" rows="2">${esc(m.text)}</textarea><div><button class="btn sm dng" data-a="dm" data-i="${i}">Excluir mensagem</button></div></div>`).join('')}<div class="mb"><input id="nmc" list="cats" placeholder="Categoria da nova mensagem"><textarea id="nmt" rows="2" placeholder="Texto da mensagem"></textarea><div><button class="btn" data-a="am">Adicionar mensagem</button></div></div></div></div></div>`;
 return h
}

/* Ações */
const A={
  go(d){
  ui.tab=d.t;
  render();
  },

  openSession(d){
  ui.tab='at';
  ui.cur=d.id;
  render();
  },
 tab(d){ui.tab=d.t;render()},
 start(d){
  const t=S.types.find(x=>x.id==d.id),s={id:'AT-'+Date.now().toString(36).toUpperCase().slice(-6),typeId:t.id,typeName:t.name,start:new Date().toISOString(),end:null,checks:t.steps.map(x=>({t:x,d:false})),notes:''};
  S.sessions.push(s);ui.cur=s.id;save();render();toast('Atendimento '+s.id+' iniciado')
 },
 sel(d){ui.cur=d.id;render()},
 fin(){const s=S.sessions.find(x=>x.id==ui.cur);s.end=new Date().toISOString();ui.cur=null;save();render();toast('Atendimento finalizado')},
 delSession(d){
    ask('Deseja realmente excluir este atendimento? Essa ação não poderá ser desfeita.',()=>{
        S.sessions=S.sessions.filter(s=>s.id!==d.id);
        save();
        close();
        render();
        toast('Atendimento excluído');
    });
},
 copy(d){const s=S.sessions.find(x=>x.id==ui.cur),ty=S.types.find(t=>t.id==s.typeId),m=ty.msgs.find(x=>x.id==d.id);copy(m.text)},
 mv(d){const t=S.tasks.find(x=>x.id==d.id),i=ST.findIndex(x=>x[0]==t.status)+ +d.d;if(i>=0&&i<3)moveTask(t.id,ST[i][0])},
 completeTask(d){moveTask(d.id,'done')},
 ntk(){taskModal()},
 etk(d){taskModal(S.tasks.find(x=>x.id==d.id))},
 ne(){eqModal()},
 ee(d){eqModal(S.equips.find(x=>x.id==d.id))},
 fe(d){const e=S.equips.find(x=>x.id==d.id);e.end=today();e.status='Finalizado';save();render();toast('Registro finalizado')},
 nt(){
  modal('Novo tipo de atendimento',[{k:'name',l:'Nome'},{k:'cat',l:'Categoria'}],{cat:'Geral'},v=>{
   if(!v.name.trim())return 'Informe o nome';
   const t={id:uid(),name:v.name.trim(),cat:v.cat.trim()||'Geral',on:true,steps:[],msgs:[]};
   S.types.push(t);ui.cfg=t.id
  })
 },
 ct(d){ui.cfg=d.id;render()},
 dt(){ask('Excluir este tipo? O histórico dos atendimentos já feitos é mantido. Para apenas ocultá-lo, desmarque “Ativo”.',()=>{S.types=S.types.filter(x=>x.id!=ui.cfg);ui.cfg=null;save();close();render();toast('Tipo excluído')})},
 sm(d){const a=T().steps,i=+d.i,j=i+ +d.d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save();render()},
 ds(d){T().steps.splice(+d.i,1);save();render()},
 as(){const v=$('#ns').value.trim();if(!v)return;T().steps.push(v);save();render();$('#ns').focus()},
 dm(d){T().msgs.splice(+d.i,1);save();render()},
 am(){const t=$('#nmt').value.trim();if(!t)return toast('Escreva o texto da mensagem');T().msgs.push({id:uid(),cat:$('#nmc').value.trim(),text:t});save();render();toast('Mensagem adicionada')},
 bk(){
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box"><h3>Backup</h3><p class="mut sm">Copie o texto abaixo para guardar seus dados. Para restaurar, cole um backup aqui ou abra um arquivo .json e toque em Importar.</p><textarea id="bt" rows="8" spellcheck="false">${esc(JSON.stringify(S))}</textarea><div class="row" style="margin-top:10px"><button class="btn" data-a="bcopy">Copiar</button><button class="btn" data-a="bdl">Baixar .json</button><label class="btn fl">Abrir arquivo<input type="file" id="bf" accept=".json,application/json" hidden></label><button class="btn pri" data-a="bimp">Importar</button><button class="btn" data-a="mcl">Fechar</button></div></div>`;
  $('#bf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#bt').value=r.result;toast('Arquivo carregado. Toque em Importar')};r.readAsText(f)}
 },
 bcopy(){copy($('#bt').value)},
 bdl(){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('#bt').value],{type:'application/json'}));a.download='central-operacoes-'+today()+'.json';a.click();toast('Download iniciado. Se não baixar, use Copiar')}catch(e){toast('Use o botão Copiar')}},
 bimp(){
  let j;try{j=JSON.parse($('#bt').value)}catch(e){return toast('Backup inválido')}
  if(!j||!Array.isArray(j.types))return toast('Backup inválido');
  ask('Substituir todos os dados atuais por este backup?',()=>{S=j;fill();ui.cur=null;ui.cfg=null;save();close();render();toast('Backup importado')})
 },
 mcl(){close()}
};

const C={
 chk(el){S.sessions.find(x=>x.id==ui.cur).checks[+el.dataset.i].d=el.checked;save();render()},
 estat(el){const e=S.equips.find(x=>x.id==el.dataset.id);e.status=el.value;if(el.value=='Finalizado')e.end=today();save();render();toast('Status atualizado')},
 tn(el){if(el.value.trim()){T().name=el.value.trim();save();toast('Salvo')}},
 tc(el){T().cat=el.value.trim()||'Geral';save();render();toast('Salvo')},
 ta(el){T().on=el.checked;save();render();toast(el.checked?'Tipo ativado':'Tipo desativado')},
 sv(el){if(el.value.trim()){T().steps[+el.dataset.i]=el.value.trim();save();toast('Salvo')}},
 mc(el){T().msgs[+el.dataset.i].cat=el.value.trim();save();toast('Salvo')},
 mt(el){T().msgs[+el.dataset.i].text=el.value;save();toast('Salvo')}
};

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');
 if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset)
});

document.addEventListener('change',e=>{
 const c=e.target.dataset&&e.target.dataset.c;
 if(c&&C[c])C[c](e.target)
});

document.addEventListener('input',e=>{
 if(e.target.dataset&&e.target.dataset.c=='notes'){
  const s=S.sessions.find(x=>x.id==ui.cur);
  if(s){s.notes=e.target.value;save()}
 }
});

document.addEventListener('keydown',e=>{
 if(e.key=='Escape')close();
 if(e.key!='Enter')return;
 if(e.target.id=='qt'&&e.target.value.trim()){
  S.tasks.push({id:uid(),title:e.target.value.trim(),pri:'Média',rec:'Nenhuma',due:today(),notes:'',status:'todo',created:new Date().toISOString(),done:null});
  save();render();toast('Tarefa criada');$('#qt').focus()
 }
 if(e.target.id=='ns')A.as()
});

document.addEventListener('dragstart',e=>{
 const c=e.target.closest&&e.target.closest('[data-drag]');
 if(c)e.dataTransfer.setData('text/plain',c.dataset.drag)
});

document.addEventListener('dragover',e=>{
 if(e.target.closest&&e.target.closest('[data-col]'))e.preventDefault()
});

document.addEventListener('drop',e=>{
 const c=e.target.closest&&e.target.closest('[data-col]');
 if(!c)return;
 e.preventDefault();
 moveTask(e.dataTransfer.getData('text/plain'),c.dataset.col)
});

$('#modal').addEventListener('mousedown',e=>{
 if(e.target.id=='modal')close()
});

setInterval(()=>{
 const e=$('#tm');
 if(e)e.textContent=ftm(Date.now()-new Date(e.dataset.s))
},1000);

load();
render();