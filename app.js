"use strict";
const $=q=>document.querySelector(q), main=$('main'),dialog=$('dialog');
const icons={
 cards:'M6 5 4 5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h11 M9 3h10q2 0 2 2v11q0 2-2 2H9q-2 0-2-2V5q0-2 2-2Z M11 8h6 M11 12h4',
 quiz:'M8 5H5q-1 0-1 2v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-2 M9 2h6q1 0 1 1v3H8V3q0-1 1-1z M8 14l3 3 5-6',
 list:'M8 5h13M8 12h13M8 19h13 M3 5h.3M3 12h.3M3 19h.3',
 lab:'M8 7l-6 5 6 5m8-10 6 5-6 5m-2-14-4 18',
 moon:'M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 mark:'M6 3h12q1 0 1 1v17l-7-4.5L5 21V4q0-1 1-1Z',
 shuffle:'M3 6h2q3 0 6 5l2 3q2 4 5 4h3m-3-3 3 3-3 3M3 18h2q2 0 4-3M14 8q2-2 4-2h3m-3-3 3 3-3 3',
 filter:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z',
 eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',close:'M6 6l12 12M6 18 18 6',
 yes:'M4 13l5 5L20 6',repeat:'M3 4v6h6M3 10a9 9 0 1 1 1 7',play:'M6 4v16l13-8Z'
};
const I=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const btn=(a,t,c='',label='',attrs='')=>'<button type="button" class="'+c+'" data-act="'+a+'" '+(label?'aria-label="'+label+'" title="'+label+'"':'')+' '+attrs+'>'+t+'</button>';
const all=D.map(x=>x.id),pages={cards:'Карточки',quiz:'Тест',lab:'Практика',list:'Билеты'};
const groups={all:'Все билеты',u:'Не изучены',n:'Повторить',y:'Знаю',saved:'Закладки',errors:'Ошибки в тестах',basics:'Основы и проектирование',types:'SQL Server и типы данных',query:'Запросы и T-SQL',transfer:'Импорт и экспорт',backup:'Резервные копии',access:'Права доступа'};
const topic=i=>i<14||i===40?'basics':i<22?'types':i<35?'query':i<39?'transfer':i<44?'backup':'access';
let s={drill:newDrill(),dark:false,stars:[],level:{},deck:all,pos:0,mix:false,group:'all',page:'cards',quiz:null,errors:[],score:null,practice:{},count:10},persist=true;
try{Object.assign(s,JSON.parse(localStorage.getItem('mdk-1101-v1')))}catch{persist=false}
function save(){try{localStorage.setItem('mdk-1101-v1',JSON.stringify(s))}catch{persist=false}}
let flip=false,listFilter='all',search='',timer,origin=null;
function toast(msg){clearTimeout(timer);$('.toast').textContent=msg;timer=setTimeout(()=>$('.toast').textContent='',2400)}
function shuffled(arr){let a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const level=i=>s.level[i]||'u';
function ids(g){return all.filter(i=>g==='all'||g===level(i)||g===topic(i)||(g==='saved'&&s.stars.includes(i))||(g==='errors'&&s.errors.includes(i)))}
function header(){
 document.documentElement.classList.toggle('dark',s.dark);
 $('meta[name=theme-color]').content=s.dark?'#171722':'#f6f6fc';
 $('nav').innerHTML=Object.entries(pages).map(([k,v])=>btn('page:'+k,I(k)+v,s.page===k?'active':'','',s.page===k?'aria-current="page"':'')).join('');
 $('.tools').innerHTML=btn('bookmarks',I('mark')+s.stars.length,s.stars.length?'saved':'','Закладки, '+s.stars.length)+btn('theme',I(s.dark?'sun':'moon'),'',s.dark?'Светлая тема':'Тёмная тема')
}
function render(up=true){
 document.body.classList.toggle('studying',s.page==='cards');
 setGuideLink();save();header();main.innerHTML=({cards,quiz,lab,list})[s.page]();
 if(s.page==='list'){$('#search').value=search;fillList()}
 if(up)window.scrollTo(0,0);
 if(s.page==='cards')sizeDeck();
}
function change(page){s.page=page;flip=false;origin=null;render()}
const mark=i=>btn('star:'+i,I('mark'),'icon '+(s.stars.includes(i)?'saved':''),s.stars.includes(i)?'Убрать из закладок':'Добавить в закладки','aria-pressed="'+s.stars.includes(i)+'"');
const badge=i=>'<span class="badge">Билет № '+(i+1)+'</span>';
const head=i=>'<div class="cardhead">'+badge(i)+mark(i)+'</div>';
const title=(t,extras='')=>'<div class="title"><h1>'+t+'</h1><div class="row">'+extras+'</div></div>';
const example=d=>'<div class="example"><strong>Пример</strong>'+(d.eg[0]==='#'?'<pre>'+esc(d.eg.slice(1))+'</pre>':'<p>'+esc(d.eg)+'</p>')+'</div>';
const answer=d=>'<div class="flow answer"><h2>'+esc(d.title)+'</h2>'+d.a.map(x=>'<p>'+esc(x)+'</p>').join('')+example(d)+'</div>';
const empty=(msg,act='group:all',label='Все билеты')=>'<div class="empty panel flow"><p>'+msg+'</p>'+btn(act,label,'outline')+'</div>';
const bar=(n,total)=>'<div class="track"><div style="width:'+n/total*100+'%"></div></div>';
function cards(){
 const i=s.deck[s.pos],d=D[i];
 if(!d)return empty('В этом наборе пока нет билетов.');
 const stats='<div class="stats">'+[['y','yes','Знаю'],['n','no','Повторить'],['u','','Не изучены']].map(([g,c,t])=>btn('status:'+g,'<i class="'+c+'"></i>'+t+' <b>'+ids(g).length+'</b>')).join('')+'</div>';
 const filter=s.group==='all'?'':btn('group:all','<span>'+groups[s.group]+'</span>'+I('close'),'pill on','Вернуться ко всем билетам');
 const back=origin?btn('return',I('list')+'К списку','link','К списку билетов'):'';
 const toolbar='<div class="deck-top"><h1>Тренировка</h1>'+back+(filter||(!origin?stats:''))+'</div>';
 const tools=btn('shuffle',I('shuffle'),'icon '+(s.mix?'selected':''),s.mix?'Вернуть порядок билетов':'Перемешать билеты','aria-pressed="'+s.mix+'"')+
   btn('filters',I('filter'),'icon '+(s.group!=='all'?'selected':''),'Выбрать тему или набор')+mark(i);
 const question='<div class="front"><img src="database.svg" alt="" draggable="false"><h2>'+esc(d.q)+'</h2></div>';
 const solution='<div class="card-text"><h2>'+esc(d.title)+'</h2><div class="full-text">'+d.a.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div><p class="brief">'+esc(shortAnswers[i])+'</p></div>'+
   '<div class="card-extras">'+btn('flip','Вопрос','link','Скрыть ответ')+btn('explain','Подробнее','link more')+btn('sample','Пример','link')+'</div>';
 const card='<div class="stack"><article class="card"><div class="cardhead">'+badge(i)+'<div class="card-tools">'+tools+'</div></div><div class="face" aria-live="polite">'+(flip?solution:question)+'</div></article></div>';
 const pager='<div class="pager">'+btn('prev',I('prev'),'circ','Предыдущий билет')+btn('jump','<span><b>'+(s.pos+1)+'</b> из '+s.deck.length+'</span>','','Перейти к карточке')+btn('next',I('next'),'circ','Следующий билет')+'</div>';
 const controls=flip?btn('rate:n',I('repeat')+'Повторить','again')+btn('rate:y',I('yes')+'Знаю','good'):btn('flip',I('eye')+'Показать ответ','primary');
 return toolbar+card+'<div class="deck-bottom">'+pager+'<div class="deck-actions">'+controls+'</div></div>'
}
// Measure after layout, including changes to the mobile browser chrome and text size.
function fitCard(){
 const face=main.querySelector('.face');
 if(!face)return;
 const text=face.querySelector('.card-text');
 if(text){
  face.classList.remove('compact','tight');
  if(text.scrollHeight>text.clientHeight+1)face.classList.add('compact');
  if(text.scrollHeight>text.clientHeight+1)face.classList.add('tight');
 }else{
  const front=face.querySelector('.front');
  front.classList.remove('tight');
  if(front.scrollHeight>front.clientHeight+1)front.classList.add('tight');
 }
}
function sizeDeck(){
 if(s.page!=='cards')return;
 const nav=$('nav');
 main.style.setProperty('--nav-height',(getComputedStyle(nav).position==='fixed'?nav.offsetHeight:0)+'px');
 fitCard()
}
const deckObserver=new ResizeObserver(sizeDeck);
deckObserver.observe($('nav'));
deckObserver.observe(main);
window.addEventListener('resize',sizeDeck);
function startDeck(g,i=null){
 let a=ids(g);if(!a.length){toast('В этом наборе пока нет билетов');return}
 s.group=g;s.deck=s.mix?shuffled(a):a;s.pos=Math.max(0,s.deck.indexOf(i));s.page='cards';flip=false;render()
}
function move(step){s.pos=(s.pos+step+s.deck.length)%s.deck.length;flip=false;render()}
function rate(g){
 const id=s.deck[s.pos];s.level[id]=g;
 if(['n','u','y'].includes(s.group)&&s.group!==g){
  s.deck.splice(s.pos,1);
  if(!s.deck.length){finish('Набор пройден');return}
  s.pos%=s.deck.length;flip=false;render()
 }else if(s.pos===s.deck.length-1){finish('Конец набора')}else move(1)
}
function finish(msg){s.deck=ids(s.group);if(!s.deck.length){s.deck=all;s.group='all'}s.pos=0;flip=false;render();modal(msg,'<p class="muted">Знаю — '+ids('y').length+' из 50. На повторение — '+ids('n').length+'.</p>'+(ids('n').length?btn('group:n','Повторить сложные','primary'):'')+btn('close','К началу набора','outline wide'))}
function modal(t,body){dialog.innerHTML='<div class="flow"><div class="cardhead"><h2>'+t+'</h2>'+btn('close',I('close'),'icon','Закрыть')+'</div>'+body+'</div>';dialog.showModal()}
function filters(){
 modal('Выбрать карточки','<div>'+Object.entries(groups).map(([g,t],n)=>(n===6?'<h3 style="margin:15px 12px 8px">По темам</h3>':'')+btn('group:'+g,t+'<span>'+ids(g).length+'</span>','option '+(s.group===g?'selected':''))).join('')+'</div>')
}
function list(){
 return title('Билеты',btn('random',I('shuffle')+'Случайный','outline'))+'<input type="search" id="search" placeholder="Поиск по номеру или теме" aria-label="Поиск по билетам"><div class="filters">'+['all','saved','y','n','u','errors'].map(g=>btn('lf:'+g,(g==='all'?'Все':g==='errors'?'Ошибки':groups[g])+' · '+ids(g).length,'pill '+(listFilter===g?'on':''))).join('')+'</div><div class="list" id="results"></div>'
}
function fillList(){
 const q=search.toLowerCase().trim().replace(/^№\s*/,'').replaceAll('ё','е');
 const visible=ids(listFilter).filter(i=>/^\d+$/.test(q)?i+1===Number(q):(D[i].title+' '+D[i].q).toLowerCase().replaceAll('ё','е').includes(q));
 $('#results').innerHTML=visible.map(i=>'<div class="item">'+btn('open:'+i,'<span class="num '+level(i)+'">'+(i+1)+'</span><span>'+esc(D[i].title)+'<small>'+groups[topic(i)]+' · '+(level(i)==='u'?'Не изучен':groups[level(i)])+'</small></span>')+mark(i)+'</div>').join('')||empty(q?'Поиск не дал результатов.':listFilter==='saved'?'Нажми на закладку в углу карточки, чтобы сохранить билет.':'Здесь пока нет билетов.','lf:all','Показать все')
}
function startTest(mode){
 let pool=mode==='wrong'?s.quiz.wrong:mode==='errors'?s.errors:mode==='saved'?s.stars:mode==='n'?ids('n'):all;
 if(!pool.length)return;
 let queue=shuffled(pool).slice(0,mode==='all'?s.count:50);
 s.quiz={queue,current:0,wrong:[],pick:null,order:shuffled([0,1,2,3])};change('quiz')
}
function quiz(){
 const z=s.quiz;
 if(!z)return title('Тест')+'<section class="panel flow"><span class="badge">МДК 11.01</span><h2>Проверь себя</h2><p>Выбери один из четырёх вариантов. После каждого ответа появится объяснение, а в конце можно будет повторить ошибки.</p><h3>Сколько вопросов?</h3><div class="row equal">'+[10,25,50].map(n=>btn('count:'+n,n,'outline '+(s.count===n?'ison':''))).join('')+'</div>'+btn('start:all',I('play')+'Начать тест','primary')+(s.score?'<p class="muted">Последний результат — '+s.score+'</p>':'')+'</section><div class="list">'+[['errors','Работа над ошибками',s.errors.length],['n','Из сложных карточек',ids('n').length],['saved','По закладкам',s.stars.length]].map(([k,t,n])=>n?btn('start:'+k,t+' · '+n,'outline'):'').join('')+'</div>';
 if(z.current>=z.queue.length)return title('Результат')+'<section class="panel flow"><b class="score">'+s.score+'</b><h2>'+(z.wrong.length?'Осталось разобрать ошибки':'Все ответы верны!')+'</h2>'+(z.wrong.length?btn('start:wrong','Повторить ошибки · '+z.wrong.length,'primary'):'')+btn('end','Новый тест','outline wide')+'</section><div class="list">'+z.wrong.map(i=>'<details><summary>№ '+(i+1)+' · '+esc(D[i].title)+I('down')+'</summary><div class="inside"><b>'+esc(D[i].test)+'</b><p style="color:var(--green)">'+esc(D[i].choices[0])+'</p>'+answer(D[i])+'</div></details>').join('')+'</div>';
 const d=D[z.queue[z.current]],done=z.pick!==null;
 return title('Вопрос '+(z.current+1)+' из '+z.queue.length,btn('exit',I('close'),'outline icon','Прервать тест'))+'<article class="panel flow">'+bar(z.current+Number(done),z.queue.length)+head(d.id)+'<h2>'+esc(d.test)+'</h2><div class="list">'+z.order.map((v,j)=>btn('pick:'+v,'<em>'+('АБВГ'[j])+'</em>'+esc(d.choices[v]),'choice '+(done?(v===0?'right':v===z.pick?'wrong':''):''),'',done?'disabled':'')).join('')+'</div>'+(done?'<div id="feedback" role="status" class="flow"><div class="note '+(z.pick===0?'right':'wrong')+'"><strong>'+(z.pick===0?'Верно!':'Правильный ответ — '+esc(d.choices[0]))+'</strong></div>'+btn('advance',z.current===z.queue.length-1?'Показать результат':'Следующий вопрос','primary')+'<p>'+esc(d.a[0])+'</p><p>'+esc(d.a[1])+'</p>'+example(d)+'</div>':'')+'</article>'
}
function pick(v){
 const z=s.quiz;if(!z||z.pick!==null)return;
 const i=z.queue[z.current];z.pick=v;
 s.errors=s.errors.filter(id=>id!==i);
 if(v!==0){z.wrong.push(i);s.errors.push(i)}
 render(false);$('#feedback .primary').scrollIntoView({block:'nearest'})
}
function advance(){
 const z=s.quiz;if(!z||z.pick===null)return;
 z.current++;z.pick=null;z.order=shuffled([0,1,2,3]);if(z.current===z.queue.length)s.score=(z.queue.length-z.wrong.length)+' из '+z.queue.length;render()
}
function lab(){
 const mode=s.labMode||'guide';
 const switcher='<div class="labtabs">'+[['guide','Материал'],['phone','Задания'],['ssms','SSMS']].map(([key,label])=>btn('labmode:'+key,label,'outline '+(mode===key?'ison':''),'','aria-pressed="'+(mode===key)+'"')).join('')+'</div>';
 return title('Практика')+switcher+(mode==='guide'?guide():mode==='ssms'?fullLab():phoneLab())
}
function phoneLab(){
 const z=s.drill;
 if(z.index===z.queue.length){
  const misses=z.queue.filter(k=>z.picks[k]!==0);
  return '<section class="panel flow"><span class="badge">Пример · Игрушки</span><h2>Верно '+(z.queue.length-misses.length)+' из '+z.queue.length+'</h2>'+(misses.length?btn('retryDrill','Повторить ошибки · '+misses.length,'primary'):'<p>Все шаги выполнены. Можно переходить к работе с полным набором данных.</p>')+btn('allDrills','Пройти заново','outline wide')+btn('labmode:ssms','Перейти к заданиям в SSMS','link wide')+'</section>'
 }
 const k=z.queue[z.index], [name,text,choices,why]=drills[k],pick=z.picks[k],done=pick!==undefined;
 return '<section class="panel flow"><div class="cardhead"><span class="badge">Пример · Игрушки</span><b class="muted">'+(z.index+1)+' из '+z.queue.length+'</b></div>'+bar(z.index+Number(done),z.queue.length)+'<h2>'+esc(name)+'</h2><p>'+esc(text)+'</p><div class="list">'+z.order.map((v,j)=>btn('drill:'+v,'<em>'+('АБВГ'[j])+'</em>'+esc(choices[v]),'choice '+(done?(v===0?'right':v===pick?'wrong':''):''),'',done?'disabled':'')).join('')+'</div>'+(done?'<div class="flow" id="feedback" role="status"><div class="note '+(pick===0?'right':'wrong')+'"><b>'+(pick===0?'Верно!':'Правильный ответ — '+esc(choices[0]))+'</b></div><p>'+esc(why)+'</p>'+btn('stepDrill',z.index===z.queue.length-1?'Показать результат':'Следующее задание','primary')+'</div>':'')+'</section>'
}
function newDrill(queue=[0,1,2,3,4,5,6]){
 return {queue,index:0,picks:{},order:shuffled([0,1,2,3])}
}
function fullLab(){

 const n=Object.keys(s.practice).length;
 return '<section class="panel flow"><span class="badge">Учебный пример · 060</span><h2>Продажа детских игрушек</h2><p>Проверка чисел подходит только для примера с игрушками. В другом CSV будут свои поля и итоги. Если файла нет, можно сразу открыть разбор каждого шага. SQL выполняй в SSMS.</p><div class="cardhead"><b id="pCount">Решено '+n+' из 7</b>'+btn('resetLab','Сбросить','link')+'</div><div id="pBar">'+bar(n,7)+'</div></section><div class="list"><details><summary>'+I('list')+'Условия и пример расчёта'+I('down')+'</summary><div class="inside flow"><p>Одна уникальная исходная строка — одна продажа. Пустые блоки А–Г не образуют позиций. Полное ФИО после очистки однозначно определяет человека в пределах одной роли.</p><p>Регистр, лишние пробелы и приставка «г.» у города не меняют сущность. Даты — ГГГГ-ММ-ДД или ДД.ММ.ГГГГ. Время — 24-часовое. Скидки «5», «5%» и «5 %» равны, «нет» означает ноль.</p><p>Сумма позиции = цена × количество × (100 − скидка) / 100. Например, 3 игрушки по 990 ₽ со скидкой 12 % стоят 2 613,60 ₽.</p><p>Сохрани все статусы. Для отчётов используй только завершённые продажи. На защите покажи схему, запросы и результаты проверок.</p></div></details>'+
 P.map((p,i)=>'<details id="step'+i+'"><summary><span class="num '+(s.practice[i]?'y':'')+'">'+(s.practice[i]?I('yes'):i+1)+'</span>'+esc(p.title)+I('down')+'</summary><div class="inside"><p class="reading">'+esc(p.desc)+'</p><h3 style="margin:18px 0 12px">'+esc(p.q)+'</h3><div class="row"><input id="p'+i+'" aria-label="Ответ на задание '+(i+1)+'" type="text" inputmode="decimal" placeholder="Ответ" value="'+(s.practice[i]?p.val.replace('.',','):'')+'">'+btn('check:'+i,'Проверить','outline ison')+'</div><p role="status" id="msg'+i+'" class="checkinfo"></p>'+btn('solution:'+i,'Показать разбор','link wide','','aria-expanded="false"')+'<div class="flow" id="sol'+i+'" hidden><p><strong>'+esc(p.ex)+'</strong></p>'+(i===4?report():'')+'<p>'+esc(p.a)+'</p><div class="label">Пример T-SQL</div><pre>'+esc(p.sql)+'</pre><p class="muted">Фрагмент для учебной схемы. Сверь имена таблиц, полей и значения ID со своей базой.</p></div></div></details>').join('')+'</div>'
}
function report(){
 return '<div class="report">'+[['Игровые наборы','10 119','42 249 123,00','2 751 367,40','39 497 755,60'],['Игрушечный транспорт','10 120','27 459 066,00','1 780 715,40','25 678 350,60'],['Конструкторы','10 497','31 183 741,00','2 022 245,93','29 161 495,07'],['Мягкие игрушки','10 304','24 679 756,00','1 628 536,91','23 051 219,09']].map(([t,n,a,b,c])=>'<div><b>'+t+' · '+n+'</b><span>До скидок '+a+' ₽</span><span>Скидки '+b+' ₽</span><span>После скидок '+c+' ₽</span></div>').join('')+'</div>'
}
function check(i){
 const value=$('#p'+i).value.trim().replace(/[\s₽]/g,'').replace(',','.');
 const ok=/^\d+(\.\d+)?$/.test(value)&&Number(value)===Number(P[i].val),msg=$('#msg'+i);
 msg.textContent=ok?'Верно!':!value?'Сначала введи число.':'Пока не совпадает. Проверь расчёт или открой разбор.';
 msg.className='checkinfo '+(ok?'right':'wrong');
 if(ok){
  s.practice[i]=true;save();let n=Object.keys(s.practice).length;
  $('#pCount').textContent='Решено '+n+' из 7';$('#pBar').innerHTML=bar(n,7);
  let num=$('#step'+i+' .num');num.classList.add('y');num.innerHTML=I('yes')
 }
}
function jump(){let n=Number($('#position').value);if(!Number.isInteger(n)||n<1||n>s.deck.length){$('#position').reportValidity();return}dialog.close();s.pos=n-1;flip=false;render()}
function action(b){
 let [name,v]=b.dataset.act.split(':'),i=Number(v);
 if(dialog.open&&name!=='go')dialog.close();
 switch(name){
 case 'labmode':s.labMode=v;render();break;
 case 'copySQL':copySQL(b);break;
 case 'toc':contents();break;
 case 'lesson':s.lesson=i;render();break;
 case 'drill':{
  const k=s.drill.queue[s.drill.index];if(s.drill.picks[k]!==undefined)break;
  s.drill.picks[k]=i;render(false);$('#feedback').scrollIntoView({block:'nearest'});break
 }
 case 'stepDrill':s.drill.index++;s.drill.order=shuffled([0,1,2,3]);render();break;
 case 'allDrills':s.drill=newDrill();render();break;
 case 'retryDrill':s.drill=newDrill(s.drill.queue.filter(k=>s.drill.picks[k]!==0));render();break;
 case 'theme':s.dark=!s.dark;save();header();break;
 case 'home':change('cards');break;
 case 'page':if(v==='lab'&&s.page!=='lab')s.labMode='guide';if(v==='list'){search='';listFilter='all'}change(v);break;
 case 'bookmarks':search='';listFilter='saved';change('list');break;
 case 'star':{
  const adding=!s.stars.includes(i);
  if(adding)s.stars.push(i);else s.stars=s.stars.filter(j=>j!==i);
  if(s.page==='list')render(false);
  else{save();header();b.outerHTML=mark(i)}
  toast(adding?'Билет добавлен в закладки':'Билет убран из закладок');break
 }
 case 'sample':modal('Пример',example(D[s.deck[s.pos]]).replace('<strong>Пример</strong>','')+btn('close','К ответу','outline wide'));break;
 case 'explain':{
  const d=D[s.deck[s.pos]];
  modal(d.title,d.a.map(x=>'<p>'+esc(x)+'</p>').join('')+example(d)+btn('close','К ответу','outline wide'));break
 }
 case 'flip':flip=!flip;render();break;
 case 'next':move(1);break;
 case 'prev':move(-1);break;
 case 'jump':modal('Перейти к карточке','<input required type="number" id="position" min="1" max="'+s.deck.length+'" inputmode="numeric" placeholder="От 1 до '+s.deck.length+'" aria-label="Номер карточки">'+btn('go','Перейти','primary'));$('#position').focus();break;
 case 'go':jump();break;
 case 'rate':rate(v);break;
 case 'shuffle':{
  const before=s.deck[s.pos];s.mix=!s.mix;
  if(s.mix){s.deck=shuffled(s.deck);if(s.deck.length>1&&s.deck[0]===before)s.deck.push(s.deck.shift());s.pos=0}
  else{s.deck.sort((a,b)=>a-b);s.pos=0}
  flip=false;render();toast(s.mix?'Карточки перемешаны':'Билеты по порядку');break
 }
 case 'filters':filters();break;
 case 'status':case 'group':origin=null;startDeck(v);break;
 case 'lf':listFilter=v;search='';render();break;
 case 'open':origin=window.scrollY+1;startDeck(listFilter,i);break;
 case 'return':{const y=origin-1;change('list');window.scrollTo(0,y);break}
 case 'random':{const a=ids(listFilter);if(!a.length){toast('Набор пуст');break}origin=1;startDeck(listFilter,a[Math.floor(Math.random()*a.length)]);break}
 case 'count':s.count=i;render(false);break;
 case 'start':startTest(v);break;
 case 'pick':pick(i);break;
 case 'advance':advance();break;
 case 'exit':modal('Прервать тест?','<p>Текущая попытка завершится без результата. Отмеченные ошибки сохранятся.</p>'+btn('close','Продолжить тест','primary')+btn('end','Прервать','outline wide'));break;
 case 'end':s.quiz=null;render();break;
 case 'solution':{
 const target=$('#sol'+i);target.hidden=!target.hidden;b.textContent=target.hidden?'Показать разбор':'Скрыть разбор';b.setAttribute('aria-expanded',!target.hidden);break
 }
 case 'check':check(i);break;
 case 'resetLab':modal('Сбросить практику?','<p>Отметки о решении семи заданий будут удалены. Карточки и тесты сохранятся.</p>'+btn('close','Отмена','primary')+btn('resetNow','Сбросить','outline wide'));break;
 case 'resetNow':s.practice={};render();break;
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b&&!b.disabled)action(b);else if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dialog.close()}});
document.addEventListener('input',e=>{if(e.target.id==='search'){search=e.target.value;fillList()}});
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'){
  if(e.key==='Enter'){if(e.target.id==='position')jump();else if(/^p\d+$/.test(e.target.id))check(+e.target.id.slice(1));else e.target.blur()}
  return
 }
 if(dialog.open||s.page!=='cards'||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='ArrowRight')move(1);
 if(e.key==='ArrowLeft')move(-1);
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();flip=!flip;render()}
});
let touch=null;
main.addEventListener('touchstart',e=>{touch=e.touches.length===1&&e.target.closest('.card')&&!e.target.closest('button,pre')?e.touches[0]:null},{passive:true});
main.addEventListener('touchend',e=>{if(!touch||s.page!=='cards'||window.getSelection().toString())return;
 const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY;touch=null;
 if(Math.abs(x)>62&&Math.abs(x)>Math.abs(y)*1.8)move(x<0?1:-1)
},{passive:true});
guideHash();render();if(!persist)toast('Хранилище недоступно. Прогресс сохранится только до закрытия страницы.');
