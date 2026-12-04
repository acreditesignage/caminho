'use strict';
const CHAPTERS={"genesis":50,"exodus":40,"leviticus":27,"numbers":36,"deuteronomy":34,"joshua":24,"judges":21,"ruth":4,"1-samuel":31,"2-samuel":24,"1-kings":22,"2-kings":25,"1-chronicles":29,"2-chronicles":36,"ezra":10,"nehemiah":13,"esther":10,"job":42,"psalms":150,"proverbs":31,"ecclesiastes":12,"song-of-solomon":8,"isaiah":66,"jeremiah":52,"lamentations":5,"ezekiel":48,"daniel":12,"hosea":14,"joel":3,"amos":9,"obadiah":1,"jonah":4,"micah":7,"nahum":3,"habakkuk":3,"zephaniah":3,"haggai":2,"zechariah":14,"malachi":4,"matthew":28,"mark":16,"luke":24,"john":21,"acts":28,"romans":16,"1-corinthians":16,"2-corinthians":13,"galatians":6,"ephesians":6,"philippians":4,"colossians":4,"1-thessalonians":5,"2-thessalonians":3,"1-timothy":6,"2-timothy":4,"titus":3,"philemon":1,"hebrews":13,"james":5,"1-peter":5,"2-peter":3,"1-john":5,"2-john":1,"3-john":1,"jude":1,"revelation":22};
const SOURCE='https://api.midvash.com/v1/alm1911/';
const MAX_BYTES=180000;
function validPath(url){const m=/^\/api\/bible\/([a-z0-9-]{1,30})\/([1-9]\d{0,2})$/.exec(url);if(!m||!Object.hasOwn(CHAPTERS,m[1])||Number(m[2])>CHAPTERS[m[1]])return null;return {book:m[1],chapter:Number(m[2])}}
function validatePayload(raw,book,chapter){
 const d=raw?.data,credit=raw?.meta?.copyright;
 if(!d||d.version!=='alm1911'||d.book!==book||Number(d.chapter)!==chapter||!Array.isArray(d.verses)||!d.verses.length||d.verses.length>200||d.verses.some(v=>typeof v!=='string'||!v.trim())||d.verses.reduce((n,v)=>n+v.length,0)>50000||raw.meta?.truncated===true||typeof credit!=='string'||!credit.trim()||credit.length>4000)throw Error('invalid chapter');
 if(d.verse!==undefined&&Number(d.verse)!==1)throw Error('partial chapter');
 if(d.verseEnd!==undefined&&Number(d.verseEnd)!==d.verses.length)throw Error('partial chapter');
 return {data:{version:'alm1911',book,chapter,verses:d.verses},meta:{copyright:credit}};
}
async function boundedJson(response){if(!response.ok||!response.body||Number(response.headers.get('content-length')||0)>MAX_BYTES)throw Error('source unavailable');const reader=response.body.getReader();let count=0;const chunks=[];try{for(;;){const part=await reader.read();if(part.done)break;count+=part.value.byteLength;if(count>MAX_BYTES)throw Error('oversize');chunks.push(Buffer.from(part.value))}return JSON.parse(Buffer.concat(chunks).toString('utf8'))}finally{try{await reader.cancel()}catch{}reader.releaseLock()}}
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(JSON.stringify(data))}
function createBible({fetcher=globalThis.fetch,clock=Date.now}={}){
 const cache=new Map(),pending=new Map(),ttl=24*3600000;
 return async(req,res,url)=>{
 if(url!=='/api/bible'&&!url.startsWith('/api/bible/'))return false;
 if(req.method!=='GET'){send(res,405,{message:'Método inválido.'});return true}
 const params=validPath(url);if(!params){send(res,400,{message:'Livro ou capítulo inválido.'});return true}
 const key=params.book+'/'+params.chapter,previous=cache.get(key);
 if(previous&&clock()-previous.at<ttl){cache.delete(key);cache.set(key,previous);send(res,200,previous.data);return true}
 try{
 let job=pending.get(key);
 if(!job){if(pending.size>=6){send(res,503,{message:'Consulta temporariamente indisponível.'});return true}
 job=(async()=>{const headers={Accept:'application/json'};if(previous?.etag)headers['If-None-Match']=previous.etag;
 const response=await fetcher(SOURCE+key,{method:'GET',headers,redirect:'error',signal:AbortSignal.timeout(7500)});
 const data=response.status===304&&previous?previous.data:validatePayload(await boundedJson(response),params.book,params.chapter);
 const etag=response.headers.get('etag')||previous?.etag||'';
 cache.delete(key);cache.set(key,{data,etag,at:clock()});while(cache.size>128)cache.delete(cache.keys().next().value);
 return data})().finally(()=>pending.delete(key));pending.set(key,job)}
 send(res,200,await job);
 }catch{send(res,502,{message:'Não foi possível consultar a fonte bíblica agora.'})}
 return true;
 };
}
module.exports={createBible,validPath,validatePayload,CHAPTERS};
