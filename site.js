{
const $=i=>document.getElementById(i);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const botao=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IC={copiar:'M9 9h11v12H9zM5 15H4V3h11v2',baixar:'M12 3v12m-5-5 5 5 5-5M4 20h16',ok:'m4 13 5 5L20 6'};
function icone(n){const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),p=document.createElementNS(N,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',IC[n]);s.append(p);return s}

/* recado e cópia: usados na página inicial e na página do post */
let relogio;
function recado(t){const r=$('recado');r.textContent=t;r.classList.add('on');clearTimeout(relogio);relogio=setTimeout(()=>r.classList.remove('on'),3200)}
async function copiarTexto(t){
  try{await navigator.clipboard.writeText(t);return true}catch(e){
    const a=el('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();
    let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}
}
async function copiarBotao(b,t,feito,aviso,falha){
  const s=b.querySelector('span'),antes=b.dataset.antes||(b.dataset.antes=s.textContent),ok=await copiarTexto(t);
  const d=b.querySelector('path'),forma=b.dataset.forma||(b.dataset.forma=d.getAttribute('d'));
  s.textContent=ok?feito:'Não copiou';b.classList.toggle('feito',ok);if(ok)d.setAttribute('d',IC.ok);
  recado(ok?aviso:'Não deu para copiar. '+falha);
  clearTimeout(b.t);b.t=setTimeout(()=>{s.textContent=antes;d.setAttribute('d',forma);b.classList.remove('feito')},2600);
}
const COPIOU='Legenda copiada. Agora baixe a arte, crie o post no Instagram e cole a legenda.';

/* página do post */
if(document.body.dataset.post){
  const leg=$('legenda').textContent;
  for(const b of document.querySelectorAll('[data-copiar]'))b.onclick=()=>copiarBotao(b,leg,'Copiada',COPIOU,'Segure o dedo na legenda, selecione e copie.');
  for(const b of document.querySelectorAll('[data-link]'))b.onclick=()=>copiarBotao(b,b.dataset.link,'Link copiado','Link copiado.','Copie o endereço na barra do navegador.');
  /* veio da lista? então voltar devolve o mesmo filtro e o mesmo lugar */
  const v=document.querySelector('.volta');
  try{const r=new URL(document.referrer);if(r.origin===location.origin&&r.pathname==='/'&&history.length>1){v.textContent='← Voltar para a lista';v.onclick=e=>{e.preventDefault();history.back()}}}catch(e){}
  /* a barra do celular some quando os botões grandes ou o fim da página estão na tela */
  const barra=document.querySelector('.barra'),vis=new Set();
  const olho=new IntersectionObserver(l=>{for(const i of l)i.isIntersecting?vis.add(i.target):vis.delete(i.target);barra.classList.toggle('some',vis.size>0)});
  document.querySelectorAll('.passo .bt.cheio,.passo [data-baixar],.outros,.pe').forEach(x=>olho.observe(x));
  const env=document.querySelector('[data-enviar]');
  if(env&&navigator.canShare&&matchMedia('(pointer:coarse)').matches)
    fetch(env.dataset.enviar).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{
      const f=new File([b],env.dataset.arquivo,{type:'image/jpeg'});
      if(!navigator.canShare({files:[f]}))return;
      env.hidden=false;$('dica-enviar').hidden=false;env.onclick=()=>{navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')recado('Não abriu. Use o botão Baixar arte.')})};
    }).catch(()=>{});
}

/* página inicial */
if($('lista')){
const PASTAS=[['times','Times','Resultados, títulos, renovações e finanças, separados por clube.'],['transferencias','Transferências','Quem chega, quem sai e quem está negociando.'],['declaracoes','Declarações','O que jogadores, técnicos e dirigentes disseram.'],['fofocas','Fofocas','Bastidores leves do futebol, sempre com fonte.'],['outros','Outros','']];
const POR_VEZ=5,CARTAS=12;
let pronto=false,escrito='',antes=null,buscou='',posts=[],series=[],pasta='',dia='',time='',mes=0,limite=POR_VEZ;
const dois=n=>String(n).padStart(2,'0');
const iso=d=>d.split('/').reverse().join('-');
const obj=d=>{const [a,m,n]=iso(d).split('-').map(Number);return new Date(a,m-1,n)};
const br=d=>dois(d.getDate())+'/'+dois(d.getMonth()+1)+'/'+d.getFullYear();
const quantos=n=>n+(n===1?' post':' posts');
const unicos=l=>[...new Set(l)];
const az=l=>[...l].sort((x,y)=>x.localeCompare(y,'pt-BR'));
const pastaDe=p=>PASTAS.some(x=>x[0]===p.pasta)?p.pasta:'outros';
const comPosts=l=>unicos(l.map(p=>p.data)).sort((x,y)=>iso(y).localeCompare(iso(x)));
const semana=d=>obj(d).toLocaleDateString('pt-BR',{weekday:'long'});
const maiuscula=s=>s[0].toUpperCase()+s.slice(1);
function apelido(x){const h=new Date(),o=new Date(h.getFullYear(),h.getMonth(),h.getDate()-1);return x===br(h)?'Hoje':x===br(o)?'Ontem':maiuscula(semana(x).split('-')[0])}
const camisa=t=>el('i','camisa c-'+slug(t));
const link=p=>'/p/'+encodeURIComponent(p.id)+'/';
function foto(p,pressa){const i=el('img');i.width=960;i.height=1200;i.alt='Arte do post: '+p.titulo;if(!pressa)i.loading='lazy';i.onerror=()=>{i.onerror=null;i.src='/'+p.imagem};i.src='/img/m/'+encodeURIComponent(p.id)+'.webp';return i}
/* a arte clicada se transforma na arte da página do post */
function marcar(a){a.addEventListener('click',()=>{document.querySelectorAll('[data-vt]').forEach(i=>{i.style.viewTransitionName='';delete i.dataset.vt});const i=a.querySelector('img');i.style.viewTransitionName='arte';i.dataset.vt=1})}

/* placa de acréscimos */
const LED={'+':[0,4,4,31,4,4,0],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],3:[14,17,1,6,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[14,16,30,17,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14]};
function placa(n){
  const t='+'+n,cols=Math.max(17,t.length*6+3),N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),ini=Math.floor((cols-(t.length*6-1))/2);
  s.setAttribute('viewBox','0 0 '+cols*10+' 90');
  for(let y=0;y<9;y++)for(let x=0;x<cols;x++){
    const c=document.createElementNS(N,'circle'),k=x-ini,g=LED[t[Math.floor(k/6)]],on=k>=0&&k%6<5&&g&&y>0&&y<8&&(g[y-1]>>(4-k%6)&1);
    c.setAttribute('cx',x*10+5);c.setAttribute('cy',y*10+5);c.setAttribute('r',4);
    if(on){if(calmo)c.classList.add('on');else setTimeout(()=>c.classList.add('on'),60+x*22)}
    s.append(c);
  }
  $('placa').replaceChildren(s);
}
let naAbertura;
function abertura(){
  const d=dia||comPosts(posts)[0];$('placa').parentNode.hidden=!d;if(!d||d===naAbertura)return;naAbertura=d;
  const v=posts.filter(p=>p.data===d),l=v.slice(0,5);
  placa(v.length);
  $('placar-texto').replaceChildren(el('span','sr',v.length+' '),el('strong','',(v.length===1?'post':'posts')+' '+(['Hoje','Ontem'].includes(apelido(d))?'de '+apelido(d).toLowerCase():'no dia')),maiuscula(semana(d))+', '+d);
  $('leque').replaceChildren(...l.map((p,n)=>{
    const a=el('a'),j=Math.ceil(n/2),i=n%2?-j:j;a.href=link(p);a.append(foto(p,true));marcar(a);
    a.style.setProperty('--i',l.length===2?n-.5:i);a.style.setProperty('--j',j);
    if(!calmo)a.animate([{opacity:0,transform:'translate(-50%,10%) rotate(0deg) scale(.8)'},{}],{duration:560,delay:70*(l.length-n),easing:'cubic-bezier(.2,.9,.3,1.1)',fill:'backwards'});
    return a}));
}

/* dias */
/* time e busca procuram em todos os dias; ao tirar o filtro, volta o dia que estava escolhido */
const soltarDia=()=>{if(dia){antes=dia;dia=''}};
const voltarDia=()=>{if(antes&&!time&&!$('busca').value.trim()){dia=antes;antes=null}};
const escolherDia=x=>{dia=x;antes=null;limite=POR_VEZ;$('jcal').open&&$('jcal').close();mostrar();const b=$('dias').querySelector('[aria-pressed=true]');b&&b.focus({preventScroll:true})};
function botoesDia(){
  const todos=comPosts(posts),v=todos.slice(0,7);if(dia&&!v.includes(dia))v.push(dia);
  const bt=(num,cima,baixo,f)=>{const b=botao('dia','',f);b.append(el('b','',num),el('span','',cima),el('small','',baixo));return b};
  const l=v.map(x=>{const b=bt(x.slice(0,2),apelido(x),obj(x).toLocaleDateString('pt-BR',{month:'short'}).replace('.','')+', '+quantos(posts.filter(p=>p.data===x).length),()=>escolherDia(x));b.setAttribute('aria-pressed',x===dia);return b});
  const t=bt(String(posts.length),'Todos','os dias',()=>escolherDia(''));t.setAttribute('aria-pressed',!dia);
  const r=$('dias'),x=r.scrollLeft;$('abre-cal').hidden=!todos.length;r.replaceChildren(t,...l);r.scrollLeft=x;
  const a=r.querySelector('[aria-pressed=true]');if(a&&(a.offsetLeft<r.scrollLeft||a.offsetLeft+a.offsetWidth>r.scrollLeft+r.clientWidth))r.scrollLeft=a.offsetLeft-r.clientWidth/2+a.offsetWidth/2;
}
function calendario(){
  const d=comPosts(posts),n=x=>{const [a,m]=iso(x).split('-').map(Number);return a*12+m-1};
  const a=Math.floor(mes/12),m=mes%12,g=el('div','grade'),t=el('div','mes');
  const seta=(s,r,x,off)=>{const b=botao('',s,()=>{mes+=x;calendario();($('cal').querySelector('[aria-label="'+r+'"]:enabled')||$('cal').querySelector('button:enabled')).focus()});b.setAttribute('aria-label',r);b.disabled=off;return b};
  t.append(seta('‹','Mês anterior',-1,mes<=n(d[d.length-1])),el('span','',maiuscula(new Date(a,m,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'}))),seta('›','Próximo mês',1,mes>=n(d[0])));
  g.append(...['dom','seg','ter','qua','qui','sex','sáb'].map(s=>el('span','',s)));
  for(let i=1;i<=new Date(a,m+1,0).getDate();i++){
    const x=br(new Date(a,m,i)),q=posts.filter(p=>p.data===x).length,b=botao('',i,()=>escolherDia(x));b.disabled=!q;
    b.setAttribute('aria-label',x+', '+(q?quantos(q):'sem posts'));if(q){b.append(el('small','',quantos(q)));b.setAttribute('aria-pressed',x===dia)}
    if(i===1)b.style.gridColumnStart=new Date(a,m,1).getDay()+1;
    g.append(b);
  }
  $('cal').replaceChildren(t,g);$('mes-vivo').textContent=t.querySelector('span').textContent;
}

/* times */
function escolherTime(t){time=t;if(t){soltarDia();pasta=''}else voltarDia();limite=POR_VEZ;$('jtime').open&&$('jtime').close();mostrar();($('ativos').querySelector('button')||$('abre-time')).focus({preventScroll:true});$('posts').scrollIntoView()}
function gradeTimes(alvo){
  const todos=series.flatMap(s=>s.times),fora=az(unicos(posts.flatMap(p=>p.times)).filter(x=>!todos.includes(x)));
  $(alvo).replaceChildren(...[...series,...(fora.length?[{nome:'Outros',times:fora}]:[])].map(s=>{
    const c=el('div','serie'),u=el('ul');c.append(el('h3','',s.nome),u);
    u.append(...az(s.times).map(t=>{const n=posts.filter(p=>p.times.includes(t)).length,li=el('li'),b=botao('','',()=>escolherTime(t===time?'':t));b.append(camisa(t),el('span','',t));if(n)b.append(el('small','',quantos(n)));b.setAttribute('aria-label',t+', '+(n?quantos(n):'nenhum post ainda'));b.setAttribute('aria-pressed',t===time);li.append(b);return li}));
    return c}));
}

/* lista de posts */
function carta(p,comData){
  const c=el('article','carta'),a=el('a','arte'),d=el('div'),cl=el('p','clubes'),ac=el('div','acoes');
  a.href=link(p);a.append(foto(p));a.setAttribute('aria-label','Abrir o post: '+p.titulo);marcar(a);
  cl.append(...p.times.map(t=>{const s=el('span');s.append(camisa(t),t);return s}));
  const b=botao('bt cheio','',()=>copiarBotao(b,p.legenda,'Copiada',COPIOU,'Toque na arte para abrir o post e copie a legenda lá.'));b.append(icone('copiar'),el('span','','Copiar legenda'));b.setAttribute('aria-label','Copiar legenda: '+p.titulo);
  const x=el('a','bt');x.href='/'+p.imagem;x.download='mais3minutos-'+p.id+'.jpg';x.append(icone('baixar'),el('span','','Baixar arte'));x.setAttribute('aria-label','Baixar arte: '+p.titulo);
  const l=el('a','ler','Ler a legenda inteira');l.href=link(p);
  ac.append(b,x);if(comData)d.append(el('p','quando',p.data+', '+PASTAS.find(x=>x[0]===pastaDe(p))[1]));
  d.append(cl,el('h4','sr',p.titulo),el('p','situacao',p.situacao),el('p','resumo',p.legenda),l,ac);c.append(a,d);return c;
}
function bloco(d,lista){
  const s=el('section','bloco'),h=el('header');s.id='dia-'+iso(d).replace(/-/g,'');
  h.append(el('h2','','Postagens do dia '+d),el('p','',maiuscula(semana(d))+', '+quantos(lista.length)));s.append(h);
  for(const [id,nome,sobre] of PASTAS){
    let v=lista.filter(p=>pastaDe(p)===id);if(!v.length)continue;
    if(id==='times')v=v.sort((x,y)=>x.times[0].localeCompare(y.times[0],'pt-BR'));
    const c=el('section','pasta'),t=el('div'),g=el('div','cartas');t.append(el('h3','',nome),el('p','',sobre));g.append(...v.map(p=>carta(p)));c.append(t,g);s.append(c);
  }
  return s;
}
function mostrar(){
  const q=norm($('busca').value.trim());
  botoesDia();abertura();gradeTimes('todos-times');
  const passa=(p,semDia)=>(semDia||!dia||p.data===dia)&&(!time||p.times.includes(time))&&norm(p.titulo+' '+p.legenda+' '+p.times.join(' ')+' '+p.selo).includes(q);
  const base=posts.filter(p=>passa(p)),v=base.filter(p=>!pasta||pastaDe(p)===pasta);
  $('pastas').replaceChildren(...[['','Tudo'],...PASTAS].map(([id,nome])=>{
    const n=id?base.filter(p=>pastaDe(p)===id).length:base.length;if(id==='outros'&&!n)return null;
    const b=botao('',nome,()=>{pasta=id;limite=POR_VEZ;mostrar();if($('lista').getBoundingClientRect().top<0)$('lista').scrollIntoView({behavior:'instant'});$('pastas').querySelector('[aria-pressed=true]').focus({preventScroll:true})});b.append(el('span','',n));b.setAttribute('aria-label',nome+', '+quantos(n));b.setAttribute('aria-pressed',id===pasta);return b}).filter(Boolean));
  $('abre-time').replaceChildren(camisa(time||'nenhum'),time||'Escolher time');$('abre-time').setAttribute('aria-label',time?time+', trocar de time':'Escolher time');
  const tirar=(t,f)=>{const b=botao('',t,()=>{f();voltarDia();limite=POR_VEZ;mostrar();$('abre-time').focus({preventScroll:true})});b.setAttribute('aria-label','Tirar o filtro '+t);return b};
  $('ativos').replaceChildren(...(time?[tirar(time,()=>{time=''})]:[]),...(q?[tirar('“'+$('busca').value.trim()+'”',()=>{$('busca').value='';buscou=''})]:[]));
  $('ativos').hidden=!time&&!q;
  const dias=comPosts(v),nomePasta=pasta&&PASTAS.find(x=>x[0]===pasta)[1],texto=$('busca').value.trim();
  $('conta').textContent=quantos(v.length);
  if(v.length&&(time||q||pasta&&!dia)){
    /* com filtro: uma grade só, com a data em cada cartão */
    const s=el('section','bloco'),h=el('header'),g=el('div','cartas corrida'),n=limite/POR_VEZ*CARTAS;
    h.append(el('h2','',[time,nomePasta,q&&'“'+texto+'”'].filter(Boolean).join(', ')),el('p','',quantos(v.length)+(dia?' no dia '+dia:' em todos os dias')));
    g.append(...v.slice(0,n).map(p=>carta(p,true)));s.append(h,g);$('lista').replaceChildren(s);
    if(v.length>n)$('lista').append(botao('bt preto mais','Mostrar mais posts',()=>{limite+=POR_VEZ;mostrar();const c=$('lista').querySelectorAll('.carta')[n];c&&c.querySelector('a').focus({preventScroll:true})}));
  }else{
  $('lista').replaceChildren(...dias.slice(0,limite).map(d=>bloco(d,v.filter(p=>p.data===d))));
  if(dias.length>limite)$('lista').append(botao('bt preto mais','Mostrar mais dias',()=>{const n=limite;limite+=POR_VEZ;mostrar();const h=$('lista').children[n].querySelector('a');h&&h.focus({preventScroll:true})}));
  else if(dia&&!time&&!q&&!pasta){const ant=comPosts(posts).filter(x=>iso(x)<iso(dia))[0];if(ant)$('lista').append(botao('bt preto mais','Ver o dia '+ant,()=>{escolherDia(ant);$('posts').scrollIntoView()}))}
  }
  if(!v.length){
    const e=el('div','vazio'),ac=el('div','acoes');
    e.append(el('h2','',posts.length?'Nada por aqui ainda':'Os primeiros posts estão chegando'));
    if(posts.length){
      e.append(el('p','','Nenhum post'+(time?' sobre '+time:'')+(nomePasta?' na pasta '+nomePasta:'')+(q?' com “'+$('busca').value.trim()+'”':'')+(dia?' no dia '+dia:'')+'.'));
      if(dia&&posts.some(p=>passa(p,true)&&(!pasta||pastaDe(p)===pasta)))ac.append(botao('bt cheio','Procurar em todos os dias',()=>escolherDia('')));
      ac.append(botao('bt','Ver todos os posts',()=>{pasta=time=dia='';antes=null;$('busca').value=buscou='';mostrar();$('pastas').firstChild.focus({preventScroll:true})}));e.append(ac);
    }
    $('lista').append(e);
  }
  /* o endereço guarda os filtros, para a pessoa poder mandar o link */
  const u=new URLSearchParams();if(dia!==comPosts(posts)[0]||pasta||time||q)u.set('dia',dia?iso(dia):'todos');if(pasta)u.set('pasta',pasta);if(time)u.set('time',time);if(q)u.set('busca',$('busca').value.trim());
  const s=u.toString();try{history.replaceState(null,'',location.pathname+(s?'?'+s:''))}catch(e){}
  escrito=location.search;
}
function exemplos(){
  const l=posts.slice(0,4);if(!l.length)return;const im=p=>{const i=foto(p);i.alt='';return i};
  $('f1').append(...l.map(im));$('f2').textContent=l[0].legenda;$('f3').append(im(l[0]));
}
$('abre-cal').onclick=()=>{const [a,m]=iso(dia||comPosts(posts)[0]).split('-').map(Number);mes=a*12+m-1;calendario();$('jcal').showModal()};
$('abre-time').onclick=()=>{gradeTimes('lista-times');$('jtime').showModal()};
$('qualquer').onclick=()=>escolherTime('');
$('busca').oninput=()=>{if(!pronto)return;const t=$('busca').value.trim();if(t&&!buscou)soltarDia();if(!t)voltarDia();buscou=t;limite=POR_VEZ;mostrar()};
for(const j of document.querySelectorAll('dialog')){j.querySelector('.fechar').onclick=()=>j.close();j.onclick=e=>{const r=j.getBoundingClientRect();if(e.target===j&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))j.close()}}
function lerEndereco(){
  const h=location.hash.slice(1),antigo=posts.find(p=>p.id===h);if(antigo){location.replace(link(antigo));return}
  const u=new URLSearchParams(location.search),dd=comPosts(posts),dh=dd.find(x=>'dia-'+iso(x).replace(/-/g,'')===h),du=u.get('dia');
  pasta=PASTAS.some(x=>x[0]===u.get('pasta'))?u.get('pasta'):'';
  time=u.get('time')||'';$('busca').value=buscou=u.get('busca')||'';
  dia=du==='todos'||!dh&&!du&&(time||$('busca').value)?'':dh||dd.find(x=>iso(x)===du)||dd[0]||'';
  mostrar();
  if(h&&$(h)||['dia','pasta','time','busca'].some(k=>u.has(k)))($(h)||$('posts')).scrollIntoView({behavior:'instant'});
}
addEventListener('popstate',()=>{const h=location.hash.slice(1);if(pronto&&(location.search!==escrito||/^dia-\d{8}$/.test(h)||posts.some(p=>p.id===h)))lerEndereco()});
const ler=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()});
Promise.all([ler('/posts.json'),ler('/times.json').catch(()=>[])]).then(([j,s])=>{
  posts=j;series=s;pronto=true;
  const digitado=$('busca').value;lerEndereco();if(digitado){$('busca').value=buscou=digitado;soltarDia();mostrar()}
  exemplos();
}).catch(e=>{console.error(e);const d=el('div','vazio');d.append(el('h2','','Os posts não carregaram'),el('p','','Confira sua internet e tente de novo.'),botao('bt cheio','Tentar de novo',()=>location.reload()));$('lista').replaceChildren(d)});
}
}
