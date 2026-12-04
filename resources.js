/* Recursos de leitura, formação e compartilhamento. CAMINHO 0.3.0 */
const BOOKS=[
['Gênesis','genesis',50],['Êxodo','exodo',40],['Levítico','levitico',27],['Números','numeros',36],['Deuteronômio','deuteronomio',34],['Josué','josue',24],['Juízes','juizes',21],['Rute','rute',4],['1 Samuel','1-samuel',31],['2 Samuel','2-samuel',24],['1 Reis','1-reis',22],['2 Reis','2-reis',25],['1 Crônicas','1-cronicas',29],['2 Crônicas','2-cronicas',36],['Esdras','esdras',10],['Neemias','neemias',13],['Ester','ester',10],['Jó','jo',42],['Salmos','salmos',150],['Provérbios','proverbios',31],['Eclesiastes','eclesiastes',12],['Cânticos','canticos',8],['Isaías','isaias',66],['Jeremias','jeremias',52],['Lamentações','lamentacoes',5],['Ezequiel','ezequiel',48],['Daniel','daniel',12],['Oseias','oseias',14],['Joel','joel',3],['Amós','amos',9],['Obadias','obadias',1],['Jonas','jonas',4],['Miqueias','miqueias',7],['Naum','naum',3],['Habacuque','habacuque',3],['Sofonias','sofonias',3],['Ageu','ageu',2],['Zacarias','zacarias',14],['Malaquias','malaquias',4],
['Mateus','mateus',28],['Marcos','marcos',16],['Lucas','lucas',24],['João','joao',21],['Atos','atos',28],['Romanos','romanos',16],['1 Coríntios','1-corintios',16],['2 Coríntios','2-corintios',13],['Gálatas','galatas',6],['Efésios','efesios',6],['Filipenses','filipenses',4],['Colossenses','colossenses',4],['1 Tessalonicenses','1-tessalonicenses',5],['2 Tessalonicenses','2-tessalonicenses',3],['1 Timóteo','1-timoteo',6],['2 Timóteo','2-timoteo',4],['Tito','tito',3],['Filemom','filemom',1],['Hebreus','hebreus',13],['Tiago','tiago',5],['1 Pedro','1-pedro',5],['2 Pedro','2-pedro',3],['1 João','1-joao',5],['2 João','2-joao',1],['3 João','3-joao',1],['Judas','judas',1],['Apocalipse','apocalipse',22]];
const fold=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const bookBySlug=slug=>BOOKS.find(b=>b[1]===slug);
const BIBLE_CANONICAL=["genesis","exodus","leviticus","numbers","deuteronomy","joshua","judges","ruth","1-samuel","2-samuel","1-kings","2-kings","1-chronicles","2-chronicles","ezra","nehemiah","esther","job","psalms","proverbs","ecclesiastes","song-of-solomon","isaiah","jeremiah","lamentations","ezekiel","daniel","hosea","joel","amos","obadiah","jonah","micah","nahum","habakkuk","zephaniah","haggai","zechariah","malachi","matthew","mark","luke","john","acts","romans","1-corinthians","2-corinthians","galatians","ephesians","philippians","colossians","1-thessalonians","2-thessalonians","1-timothy","2-timothy","titus","philemon","hebrews","james","1-peter","2-peter","1-john","2-john","3-john","jude","revelation"];
function canonicalBook(slug){const i=BOOKS.findIndex(b=>b[1]===slug);return i>=0?BIBLE_CANONICAL[i]:null}
function matchesBibleBook(value,slug){if(typeof value!=='string'||!bookBySlug(slug))return false;const compact=x=>fold(x).replace(/[^a-z0-9]/g,'');const book=bookBySlug(slug);const aliases=[slug,book[0],canonicalBook(slug)];if(slug==='canticos')aliases.push('song of songs','canticle of canticles','songs','song','canticle');if(slug==='salmos')aliases.push('psalm');return aliases.some(a=>compact(a)===compact(value));}
function parseBibleRef(ref){
 const s=fold(ref).replace(/^salmo\s/,'salmos ').replace(/^cantares\s/,'canticos ').replace(/^lamentacoes de jeremias\s/,'lamentacoes ');
 const m=s.match(/^(.+?)\s+(\d+)(?::(\d+)(?:[-–](\d+))?)?/);
 if(!m)return null;const book=BOOKS.find(b=>fold(b[0])===m[1]);const chapter=Number(m[2]);if(!book||chapter<1||chapter>book[2])return null;
 return {slug:book[1],chapter,first:Number(m[3]||0),last:Number(m[4]||m[3]||0),ref:String(ref)};
}
const BIBLE_SOURCE='/api/bible';
const DEFAULT_CREDIT='Almeida 1911 (ALM1911) • Domínio público. Fonte: Midvash / github.com/damarals/biblias.';
let reading={slug:'joao',chapter:3,first:0,last:0,ref:'',status:'idle',verses:[],credit:'',error:''},readingRequest=0,readingController=null;
function normalizeBiblePayload(body,slug,chapter){
 const d=body?.data;if(!d||d.version!=='alm1911'||Number(d.chapter)!==chapter||!matchesBibleBook(d.book,slug))throw Error('A fonte retornou uma passagem diferente da solicitada.');
 let verses=Array.isArray(d.verses)?d.verses.map((v,i)=>({n:typeof v==='object'&&Number.isInteger(v?.verse)?v.verse:i+1,text:typeof v==='string'?v:typeof v?.text==='string'?v.text:''})):typeof d.text==='string'?[{n:null,text:d.text}]:[];
 if(!verses.length||verses.some(v=>!v.text.trim())||verses.reduce((n,v)=>n+v.text.length,0)>50000)throw Error('A fonte não retornou um capítulo válido.');
 const credit=typeof body.meta?.copyright==='string'&&body.meta.copyright.trim()?body.meta.copyright:DEFAULT_CREDIT;
 return {verses,credit};
}
function bibleReader(){
 const opts=(items)=>items.map(b=>'<option value="'+b[1]+'" '+(b[1]===reading.slug?'selected':'')+'>'+esc(b[0])+'</option>').join('');
 return '<section class="card reader"><div class="eyebrow">Bíblia digital · Almeida 1911</div><h2 class="spaced">Leia a Palavra</h2><p class="muted small">66 livros, 1.189 capítulos. A leitura usa uma fonte online externa, consultada pelo servidor do CAMINHO. Apenas o livro e capítulo escolhidos são solicitados à fonte. A hospedagem pode registrar acessos técnicos. O diário não é enviado.</p><div class="reader-fields"><label for="bible-book">Livro<select id="bible-book"><optgroup label="Antigo Testamento">'+opts(BOOKS.slice(0,39))+'</optgroup><optgroup label="Novo Testamento">'+opts(BOOKS.slice(39))+'</optgroup></select></label><label for="bible-chapter">Capítulo<input id="bible-chapter" type="number" min="1" max="'+bookBySlug(reading.slug)[2]+'" value="'+reading.chapter+'" inputmode="numeric"></label></div><button class="btn full" data-bible-load>'+ic('book')+' Ler capítulo</button><div id="reader-output" aria-live="polite">'+bibleOutput()+'</div></section>';
}
function bibleOutput(){
 if(reading.status==='idle')return '<p class="muted small spaced">Escolha um livro e capítulo. As 150 reflexões abaixo continuam disponíveis offline.</p>';
 const title=bookBySlug(reading.slug)[0]+' '+reading.chapter;
 if(reading.status==='loading')return '<p class="muted spaced" role="status">Carregando '+esc(title)+'…</p>';
 if(reading.status==='error')return '<div class="note warning spaced">'+esc(reading.error)+' <a href="https://www.bibliaalmeida.com/" target="_blank" rel="noopener noreferrer">Consultar a Bíblia Almeida em outra fonte.</a> As reflexões continuam disponíveis.</div>';
 const prev=reading.chapter>1||BOOKS.findIndex(b=>b[1]===reading.slug)>0;
 const next=reading.chapter<bookBySlug(reading.slug)[2]||BOOKS.findIndex(b=>b[1]===reading.slug)<BOOKS.length-1;
 return '<div class="reader-passage"><h2>'+esc(title)+'</h2>'+(reading.ref?'<p class="small muted">Referência do estudo: '+esc(reading.ref)+'. Confira também os capítulos seguintes quando a passagem continuar.</p>':'')+'<div class="row-actions"><button class="btn ghost" data-bible-step="-1" '+(prev?'':'disabled')+'>Anterior</button><button class="btn ghost" data-bible-step="1" '+(next?'':'disabled')+'>Próximo</button><button class="btn subtle" data-bible-speak>'+ic('audio')+' Ouvir / parar</button><button class="btn ghost" data-narrator-settings>Trocar voz</button></div><div class="verses">'+reading.verses.map(v=>'<p class="verse '+(v.n!==null&&reading.first&&v.n>=reading.first&&v.n<=reading.last?'highlight':'')+'">'+(v.n!==null?'<sup>'+v.n+'</sup> ':'')+esc(v.text)+'</p>').join('')+'</div><p class="small muted source-credit">'+esc(reading.credit)+'</p></div>';
}
function refreshReading(){const target=document.querySelector('#reader-output');if(target)target.innerHTML=bibleOutput()}
function syncReader(){const b=document.querySelector('#bible-book'),c=document.querySelector('#bible-chapter');if(b&&c){b.value=reading.slug;c.max=bookBySlug(reading.slug)[2];c.value=reading.chapter;}}
async function loadBible(slug,chapter,selection={}){
 const book=bookBySlug(slug);if(!book||!Number.isInteger(chapter)||chapter<1||chapter>book[2])return toast('Escolha um capítulo válido.');
 stopSpeech();if(readingController)readingController.abort();const id=++readingRequest;const controller=new AbortController();readingController=controller;
 reading={slug,chapter,first:selection.first||0,last:selection.last||0,ref:selection.ref||'',status:'loading',verses:[],credit:'',error:''};syncReader();refreshReading();
 const timer=setTimeout(()=>controller.abort(),10000);
 try{
  const response=await fetch(BIBLE_SOURCE+'/'+encodeURIComponent(canonicalBook(slug)||slug)+'/'+chapter,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('Capítulo indisponível na fonte.');
  const parsed=normalizeBiblePayload(await response.json(),slug,chapter);
  if(id!==readingRequest)return;reading={...reading,...parsed,status:'ready'};
 }catch(e){if(id!==readingRequest)return;reading.status='error';reading.error=navigator.onLine?'Não foi possível carregar este capítulo agora.':'Você está offline; a Bíblia integral exige conexão nesta versão.';}
 finally{clearTimeout(timer);if(id===readingRequest){readingController=null;refreshReading()}}
}
function openBibleRef(ref){const selection=parseBibleRef(ref);go('bible');if(selection)loadBible(selection.slug,selection.chapter,selection);else toast('Escolha o livro e capítulo no leitor bíblico.')}
function stepBible(delta){
 let i=BOOKS.findIndex(b=>b[1]===reading.slug),n=reading.chapter+delta;if(n<1){if(!i)return;i--;n=BOOKS[i][2]}else if(n>BOOKS[i][2]){if(i===BOOKS.length-1)return;i++;n=1}loadBible(BOOKS[i][1],n);
}
function speakBible(){if(reading.status!=='ready')return;const title=bookBySlug(reading.slug)[0]+', capítulo '+reading.chapter+'.';if(playNarration(title+'\n'+reading.verses.map(v=>v.text.trim()).join(' '),'bible'))toast('Leitura iniciada. Toque novamente para parar.')}
const MINISTRY=[
 {title:'Fundamentos: caráter antes do cargo',ref:'Gálatas 5:22-26',second:'1 Timóteo 3:1-13',focus:'O fruto do Espírito e a integridade têm prioridade sobre visibilidade, influência ou títulos.',study:'Examine como Paulo descreve maturidade e responsabilidade. Distingua dons de caráter: capacidade para servir não substitui uma vida íntegra.',practice:'Escolha uma atitude de serviço discreto e peça a alguém maduro uma avaliação sincera do seu caráter.'},
 {title:'Serviço apostólico',ref:'Atos 13:1-3',second:'Atos 14:21-23',focus:'A missão apostólica nas Escrituras envolve envio, proclamação, formação de comunidades e prestação de contas.',study:'Compare o envio de Barnabé e Saulo com o cuidado posterior pelas comunidades. Igrejas interpretam de formas diferentes a continuidade do título apostólico hoje.',practice:'Estude uma necessidade missionária da sua comunidade e converse com a liderança sobre uma forma responsável de ajudar.'},
 {title:'Serviço profético e discernimento',ref:'1 Coríntios 14:1-5',second:'1 Tessalonicenses 5:19-22',focus:'A edificação, o discernimento comunitário e a avaliação das palavras são essenciais. Nenhuma impressão pessoal deve ser tratada como infalível.',study:'Observe os critérios apresentados por Paulo. Não use mensagens espirituais para intimidar, controlar decisões ou prometer resultados.',practice:'Reflita com um líder confiável sobre como sua igreja avalia experiências espirituais, com humildade e responsabilidade.'},
 {title:'Serviço evangelístico',ref:'Atos 8:26-40',second:'1 Pedro 3:15-16',focus:'Compartilhar o Evangelho envolve escutar, explicar as Escrituras e respeitar a liberdade da outra pessoa.',study:'Observe como Filipe começa com uma pergunta e como Pedro orienta a responder com mansidão.',practice:'Prepare um testemunho de dois minutos sobre sua própria caminhada e compartilhe apenas com alguém disposto a ouvir.'},
 {title:'Serviço pastoral',ref:'1 Pedro 5:1-4',second:'João 10:11-18',focus:'Cuidado pastoral é serviço, não domínio. O bem-estar das pessoas deve ter prioridade sobre posição ou prestígio.',study:'Compare o cuidado do bom pastor com as orientações aos presbíteros. Reconheça limites e encaminhe problemas médicos ou psicológicos a profissionais.',practice:'Ouça alguém sem tentar resolver tudo. Preserve confidencialidade e busque ajuda apropriada quando necessário.'},
 {title:'Serviço de ensino',ref:'2 Timóteo 2:15',second:'Tiago 3:1-2',focus:'Ensinar exige estudo responsável, contexto e disposição para admitir dúvidas ou corrigir erros.',study:'Antes de aplicar um versículo, identifique autor, destinatários, contexto e propósito. Diferencie interpretação de opinião pessoal.',practice:'Prepare uma reflexão curta, leia a passagem completa e peça revisão de uma pessoa com experiência bíblica.'},
 {title:'Unidade, limites e envio',ref:'Efésios 4:11-16',second:'Romanos 12:3-8',focus:'Os ministérios cooperam para a maturidade da comunidade; não são uma hierarquia de valor pessoal.',study:'Compare as listas de dons e serviços. Diferentes tradições cristãs entendem sua aplicação contemporânea de maneiras distintas.',practice:'Monte um plano de serviço com uma ação concreta, acompanhamento de uma comunidade e um momento de revisão.'}
];
function ministryPage(){return back('more','Mais')+titleBlock('Escola ministerial','Formação para servir','Sete módulos de introdução bíblica, com estudo e prática.')+'<p class="note">Material introdutório para revisão pastoral. Não é ordenação, certificação nem diagnóstico de chamado. As tradições cristãs divergem sobre a aplicação contemporânea dos cinco ministérios.</p><div class="stack section">'+MINISTRY.map((m,i)=>'<details class="card ministry-module"><summary><span class="eyebrow">Módulo '+(i+1)+'</span><h3>'+esc(m.title)+'</h3><p class="muted small">'+esc(m.focus)+'</p></summary><div class="section"><h3>Estude</h3><p>'+esc(m.study)+'</p><div class="row-actions">'+[m.ref,m.second].map(ref=>'<button class="btn subtle" data-read-ref="'+esc(ref)+'">'+esc(ref)+'</button>').join('')+'</div><h3 class="spaced">Pratique</h3><p>'+esc(m.practice)+'</p></div></details>').join('')+'</div>'}
const INVITES=[
 ['Conhecer Jesus','Quero compartilhar um espaço de leitura bíblica e reflexão que achei interessante. Se você quiser conhecer mais sobre Jesus, o CAMINHO tem uma jornada gratuita de 30 dias. Fique à vontade para explorar.'],
 ['Recomeçar','Lembrei de você e queria compartilhar um recurso gratuito de oração, leitura bíblica e recomeço. Sem cobrança ou pressão. Se fizer sentido para você, conheça o CAMINHO.'],
 ['Crescer e servir','Encontrei uma plataforma gratuita com estudos bíblicos, jornadas de discipulado e introdução à formação ministerial. Talvez seja útil para seus estudos e seu serviço cristão.']
];
function publicAppUrl(){return location.origin+location.pathname}
function evangelismPage(){return back('more','Mais')+titleBlock('Evangelismo digital','Compartilhe com respeito','Um convite pessoal pode abrir espaço para uma conversa.')+'<p class="note">Escolha uma mensagem, personalize antes de enviar e respeite a decisão da pessoa. Nenhum contato é importado, nenhuma mensagem é enviada automaticamente.</p><div class="stack section">'+INVITES.map(([title,msg],i)=>'<div class="card"><h3>'+esc(title)+'</h3><p class="spaced">'+esc(msg)+'</p><div class="row-actions"><a class="btn" href="https://wa.me/?text='+encodeURIComponent(msg+'\n\n'+publicAppUrl())+'" target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a><button class="btn ghost" data-copy="'+esc(msg+'\n\n'+publicAppUrl())+'">Copiar convite</button></div></div>').join('')+'</div>'}
async function shareLesson(id,day){const d=track(id)?.days[day-1];if(!d)return;const url=new URL(publicAppUrl());url.searchParams.set('j',id);url.searchParams.set('d',String(day));const text='CAMINHO: '+d.title+' • '+d.ref;try{if(navigator.share){await navigator.share({title:'CAMINHO',text,url:url.href});return}}catch(e){if(e.name==='AbortError')return}await copyText(text+'\n'+url.href)}


/* Voz da leitura: conteúdo público, separado do assistente textual. */
const VOICE_PREF_KEY='caminho-narrator-v1',VOICE_RATES=[.84,.94,1,1.08];
const VOICE_SAMPLE='Que este momento de leitura seja uma oportunidade de encontrar paz, renovar a esperança e aprender a caminhar com Deus, um dia de cada vez.';
let speechGeneration=0,speechKind='',activeUtterance=null,voiceSession=null;
const voiceLang=v=>String(v?.lang||'').toLowerCase().replace(/_/g,'-');
const voiceId=v=>String(v?.voiceURI||v?.name+'|'+v?.lang);
function voiceRank(v){return (voiceLang(v)==='pt-br'?1000:voiceLang(v)==='pt'?700:100)+(/premium|enhanced|aprimorad[ao]|natural|neural|high.quality/.test(fold(v.name||''))?100:0)+(v.localService===true?20:0)+(v.default?1:0)}
function portugueseVoices(items){const seen=new Set();return Array.from(items||[]).filter(v=>v&&/^pt(?:-|$)/.test(voiceLang(v))&&voiceId(v).length<=500).sort((a,b)=>voiceRank(b)-voiceRank(a)||String(a.name).localeCompare(String(b.name),'pt-BR')).filter(v=>{const id=voiceId(v);if(seen.has(id))return false;seen.add(id);return true})}
function chooseVoice(items,id=''){const options=portugueseVoices(items);return options.find(v=>voiceId(v)===id)||options.find(v=>['pt-br','pt'].includes(voiceLang(v)))||null}
function cleanVoicePrefs(p){return {voice:typeof p?.voice==='string'&&p.voice.length<=500?p.voice:'',rate:VOICE_RATES.includes(p?.rate)?p.rate:.94}}
function voicePrefs(){if(voiceSession)return voiceSession;try{return cleanVoicePrefs(JSON.parse(localStorage.getItem(VOICE_PREF_KEY)||'null'))}catch{return cleanVoicePrefs(null)}}
function voiceSynth(){return typeof window!=='undefined'&&window.speechSynthesis&&typeof window.SpeechSynthesisUtterance==='function'?window.speechSynthesis:null}
function listNarrators(){try{return portugueseVoices(voiceSynth()?.getVoices()||[])}catch{return []}}
function splitNarration(text,max=340){const chunks=[];for(const p of String(text||'').split(/\n+/)){let s=p.replace(/\s+/g,' ').trim();while(s.length>max){const sample=s.slice(0,max+1);let cut=0;for(const m of sample.matchAll(/[.!?;:]\s/g)){if(m.index>=max*.45)cut=m.index+m[0].length}if(!cut)cut=sample.lastIndexOf(' ',max);if(cut<=0)cut=max;chunks.push(s.slice(0,cut).trim());s=s.slice(cut).trim()}if(s)chunks.push(s)}return chunks}
function cancelNarration(){speechGeneration++;speaking=false;speechKind='';activeUtterance=null;try{voiceSynth()?.cancel()}catch{}}
function playNarration(text,kind='reading',prefs=voicePrefs()){
 const synth=voiceSynth();if(!synth){toast('Leitura em voz não disponível neste navegador.');return false}
 if(speaking&&speechKind===kind){cancelNarration();toast('Áudio interrompido.');return false}
 cancelNarration();const chunks=splitNarration(text);if(!chunks.length)return false;
 const settings=cleanVoicePrefs(prefs),voice=chooseVoice(listNarrators(),settings.voice),generation=speechGeneration;let index=0;speaking=true;speechKind=kind;
 function nextPart(){
  if(generation!==speechGeneration||!speaking)return;
  if(index===chunks.length){speaking=false;speechKind='';activeUtterance=null;return}
  try{const u=new window.SpeechSynthesisUtterance(chunks[index++]);activeUtterance=u;u.lang=voice?.lang||'pt-BR';if(voice)u.voice=voice;u.rate=settings.rate;u.pitch=1;
  u.onend=()=>{if(generation===speechGeneration&&activeUtterance===u)nextPart()};
  u.onerror=()=>{if(generation===speechGeneration&&activeUtterance===u){cancelNarration();toast('Não foi possível reproduzir esta voz. Experimente outra em Voz da leitura.')}};synth.speak(u)}
  catch{if(generation===speechGeneration){cancelNarration();toast('Não foi possível iniciar a leitura em voz.')}}
 }nextPart();return speaking
}
function narratorOptions(selected){return '<option value="">Automática · priorizar voz aprimorada brasileira</option>'+listNarrators().map(v=>'<option value="'+esc(voiceId(v))+'" '+(voiceId(v)===selected?'selected':'')+'>'+esc(String(v.name)+' ('+v.lang+')'+(v.localService===false?' · online':''))+'</option>').join('')}
function narratorDialogPrefs(){return cleanVoicePrefs({voice:$('#narrator-voice')?.value||'',rate:Number($('#narrator-rate')?.value)})}
function narratorHint(){const el=$('#narrator-hint');if(!el)return;const voices=listNarrators(),v=chooseVoice(voices,$('#narrator-voice')?.value||'');el.textContent=v?'Voz selecionada: '+v.name+'.':voices.length?'Escolha uma voz em português ou instale uma voz brasileira.':'O navegador ainda não disponibilizou a lista de vozes.'}
function openNarratorSettings(){cancelNarration();if(!voiceSynth())return toast('Leitura em voz não disponível.');const p=voicePrefs();showDialog('Voz da leitura','<div class="care-form"><p>Escolha uma narração para a Bíblia e os devocionais.</p><label for="narrator-voice">Voz</label><select id="narrator-voice">'+narratorOptions(p.voice)+'</select><p id="narrator-hint" class="muted small" role="status"></p><label for="narrator-rate">Ritmo</label><select id="narrator-rate">'+[[.84,'Mais tranquilo'],[.94,'Calmo e natural'],[1,'Normal'],[1.08,'Mais rápido']].map(([n,label])=>'<option value="'+n+'" '+(p.rate===n?'selected':'')+'>'+label+'</option>').join('')+'</select><button class="btn ghost full" data-narrator-preview>'+ic('audio')+' Ouvir amostra / parar</button><button class="btn full" data-narrator-save>Usar esta voz</button><p class="muted small">A qualidade depende das vozes do aparelho. No iPhone, procure vozes aprimoradas de português (Brasil) em Ajustes > Acessibilidade > Conteúdo Falado ou Leitura e Fala. Vozes online podem depender da conexão e do provedor do navegador. Somente textos públicos são narrados. A IA permanece apenas por texto.</p></div>');narratorHint()}
function refreshNarratorOptions(){const el=$('#narrator-voice');if(!el||!$('#dialog')?.open)return;const selected=el.value;el.innerHTML=narratorOptions(selected);el.value=listNarrators().some(v=>voiceId(v)===selected)?selected:'';narratorHint()}
function previewNarrator(){playNarration(VOICE_SAMPLE,'preview',narratorDialogPrefs())}
function applyNarrator(){voiceSession=narratorDialogPrefs();let saved=false;try{localStorage.setItem(VOICE_PREF_KEY,JSON.stringify(voiceSession));saved=true}catch{}cancelNarration();closeDialog();toast(saved?'Voz e ritmo salvos neste aparelho.':'Voz e ritmo selecionados nesta sessão.')}
function initNarratorSettings(){const synth=voiceSynth();if(synth&&typeof synth.addEventListener==='function')synth.addEventListener('voiceschanged',refreshNarratorOptions);$('#dialog')?.addEventListener('close',()=>{if(speechKind==='preview')cancelNarration()})}
