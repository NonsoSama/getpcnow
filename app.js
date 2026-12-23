/* getpcnow APP. The page logic: routing, lists, laptop pages, footer. Loads after data.js and art.js. */
/* Listing health. DEAD (dead.js) = links the checker found gone. AUTO (offers-auto.js) = offers found by the finder.
   Dead links never show, auto offers older than 5 days never show, and an ad-only laptop (ad:true) disappears when its listing dies. */
var DEADL=typeof DEAD!=="undefined"?DEAD:[];
function nq(u){return String(u||"").replace(/(\.html)\?.*/,"$1")}
function alive(u){return!u||DEADL.indexOf(nq(u))<0}
function fresh(o){return!o.auto||(Date.now()-new Date(o.upd))/864e5<=5}
var ALLOFF=(typeof OFFERS!=="undefined"?OFFERS:[]).concat(typeof AUTO!=="undefined"?AUTO:[]).filter(function(o){return o.src!=="Jumia"&&alive(o.url)&&fresh(o)});
P=P.filter(function(p){var u=p.url?Object.keys(p.url).map(function(k){return p.url[k]}):[];return!(p.ad&&u.length&&u.every(function(x){return!alive(x)}))});
P.forEach(function(p){p.o=[/^Apple/.test(p.n)?"mac":"win"];if(LINUX.indexOf(p.n)>-1)p.o.push("linux")});
/* pt(p) = this laptop's price in the country now selected. It reads pr:{GH:cedis,NG:naira} from data.js, so Ghana and Nigeria can have different prices.
   The page works in naira-sized numbers inside, so a cedi price is divided by RATE here and shown back as exactly the cedis you typed. */
function pt(p){var r=p.pr||{};if(st.cur==="GH")return r.GH?r.GH/RATE:(r.NG||p.t);return r.NG||(r.GH?r.GH/RATE:p.t)}
/* hist() builds each laptop's price history and Good deal flag. It runs at start and again when the country is switched. */
function hist(){P.forEach(function(p,i){var h=[],t=pt(p),v=t,x=i*7+3;for(var k=0;k<12;k++){h.unshift(Math.round(v/1000)*1000);x=(x*9301+49297)%233280;v=v*(1+((x/233280)-0.42)*0.05)}
 p.h=h;p.avg=h.reduce(function(a,b){return a+b},0)/12;p.deal=t<=p.avg*0.95;p.chg=(t-h[7])/h[7]})}
var st={cur:"GH",cond:"All",bud:0,sort:"low"},open={},cat=null,moreOpen=false,lastCat=null,prevUse=null;
/* Country: the visitor's own choice first, then their location, then Ghana. */
var picked=null;try{picked=localStorage.getItem("country")}catch(e){}
if(picked!=="NG"&&picked!=="GH")picked=null;
st.cur=picked||(Intl.DateTimeFormat().resolvedOptions().timeZone==="Africa/Lagos"?"NG":"GH");
hist();
var $=function(i){return document.getElementById(i)};
/* Hover note on every Buy on Jiji button (Ghana and Nigeria). Change the words here. */
var BUYTIP="Confirm the specs on the listing from the seller before you pay.";
/* Phones and tablets cannot hover, so they get the same words as a small line under the buttons (hidden where hover works). */
/* soldUI(p) draws the "Sold out?" button and the "Reported sold by visitors" label under the Buy buttons. It does nothing here; live.js fills it in when a listing has a 14-day timer. */
function soldUI(p){return""}
function buyNote(p){return here(p)?'<p class="buynote">'+BUYTIP+'</p>'+soldUI(p):""}
(function(){
 function init(){
  var sty=document.createElement("style");
  sty.textContent=".tipbox{position:fixed;z-index:60;max-width:230px;padding:6px 10px;border-radius:8px;background:rgba(25,25,25,.82);color:#fff;font-size:12px;font-weight:500;line-height:1.35;text-align:center;pointer-events:none;opacity:0;transition:opacity .15s}.tipbox.on{opacity:1}.buynote{display:none;margin:6px 0 0;font-size:12px;line-height:1.35;opacity:.7}@media (hover:none){.buynote{display:block}}";
  document.head.appendChild(sty);
  var box=document.createElement("div");box.className="tipbox";box.setAttribute("role","tooltip");document.body.appendChild(box);
  function show(a){
   box.textContent=a.getAttribute("data-tip");
   var r=a.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight,x=r.left+r.width/2-w/2,y=r.top-h-8;
   if(y<6)y=r.bottom+8;
   x=Math.max(6,Math.min(x,window.innerWidth-w-6));
   box.style.left=x+"px";box.style.top=y+"px";box.classList.add("on")}
  function hide(){box.classList.remove("on")}
  function tipEl(e){return e.target.closest?e.target.closest("a[data-tip]"):null}
  document.addEventListener("mouseover",function(e){var a=tipEl(e);if(a)show(a)});
  document.addEventListener("mouseout",function(e){if(tipEl(e))hide()});
  document.addEventListener("focusin",function(e){var a=tipEl(e);if(a)show(a)});
  document.addEventListener("focusout",hide);
  window.addEventListener("scroll",hide,{passive:true})}
 if(document.body)init();else document.addEventListener("DOMContentLoaded",init)})();
function money(n){return st.cur==="NG"?"₦"+Math.round(n).toLocaleString("en-NG"):"GH₵"+Math.round(n*RATE).toLocaleString("en-GH")}
/* OFFERS (from data.js): only offers for the country now selected are used. */
function fmt(n){return st.cur==="NG"?"₦"+Math.round(n).toLocaleString("en-NG"):"GH₵"+Math.round(n).toLocaleString("en-GH")}
function offerFor(p){var b=null;ALLOFF.forEach(function(o){
 if(o.n!==p.n||o.c!==st.cur||!(o.was>o.now))return;var x=1-o.now/o.was,pc=Math.round(x*100);if(pc<1)return;
 if(!b||x>b.x)b={x:x,pct:pc,was:o.was,now:o.now,src:o.src,url:o.url,upd:o.upd,test:o.test,nowN:st.cur==="GH"?o.now/RATE:o.now}});return b}
function capOk(p){var c=cat&&CAP[cat[1]];if(!c)return true;var v=pt(p)*RATE;return v>=c[0]&&v<=c[1]}
function cc(p){return p.c==="New"?" new":p.c==="Used"?" used":""} /* colour class for the condition badge */
function here(p){return!p.cn||p.cn.indexOf(st.cur)>-1}
function ep(p){var o=offerFor(p);return o?o.nowN:pt(p)}
function budN(){return st.cur==="GH"?st.bud/RATE:st.bud}
function dk(p){var o=offerFor(p);return o?1+o.x:(p.avg-pt(p))/p.avg}
function when(d){var t=new Date(d);return isNaN(t)?"":t.toLocaleDateString("en-GB",{day:"numeric",month:"short"})}
/* Jiji button shows the going price range (from data.js JJ or jiji-bands.js), e.g. ' · GH₵8,000–8,700'. */
function jijiTag(p){var b=jijiBand(p,st.cur);return b?' · '+fmt(b[0])+'–'+fmt(b[1]).replace(/^[^\d]+/,''):''}
function sellersHtml(p,v){if(!here(p))return'<p class="note">Not listed in '+(st.cur==="NG"?"Nigeria":"Ghana")+' right now. Switch country to see where to buy.</p>';var x=v&&!v.base,r=v?v.r:null,q=v?v.s:null,o=x?null:offerFor(p),S=SELL[st.cur].filter(function(s){return s[0]==="Jiji"||(p.c==="New"&&!p.nj)}).map(function(s){return[s[0],(o&&o.url&&o.src===s[0])?o.url:((!x&&p.url&&alive(p.url[s[0]])&&(s[0]!=="Jiji"||p.url[s[0]].indexOf(st.cur==="GH"?"jiji.com.gh":"jiji.ng")>-1)&&p.url[s[0]])||(s[0]==="Jiji"?jijiLink(p,st.cur,r,q):s[1]+encodeURIComponent(qtext(p,r,q))))]});
 if(o&&o.url&&!S.some(function(s){return s[0]===o.src}))S.push([o.src,o.url]);
 if(o)S.sort(function(a,b){return(b[0]===o.src)-(a[0]===o.src)});
 return S.map(function(s,j){return'<a class="btn'+(j?"":" dark")+'" href="'+s[1]+'" target="_blank" rel="noopener" data-tip="'+BUYTIP+'">Buy on '+s[0]+(s[0]==="Jiji"?jijiTag(p):"")+"</a>"}).join("")}
function topDeals(){var L=P.map(function(p){return{p:p,o:offerFor(p)}}).filter(function(x){return x.o}).sort(function(a,b){return b.o.x-a.o.x}).slice(0,3);
 if(!L.length)return"";
 return'<h2>Best deals right now</h2><div class="grid g1">'+L.map(function(x){return'<a class="card" href="/laptop/'+slug(x.p.n)+'">'+lapImg(x.p.n)+"<h3>"+x.p.n+'</h3><p class="note"><b class="off">'+x.o.pct+"% off</b> · "+fmt(x.o.now)+" on "+x.o.src+(x.o.test?" · SAMPLE":"")+"</p></a>"}).join("")+"</div>"}
function toast(m){var t=$("toast");t.textContent=m;t.className="on";clearTimeout(toast.t);toast.t=setTimeout(function(){t.className=""},2200)}
function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
/* img(src, eager): eager=1 loads straight away (front page, visible on arrival); eager=2 also gets top priority (hero). No flag = lazy, for images further down. */
function abs(u){return/^(https?:|\/|data:)/.test(u)?u:"/"+u}
function img(src,eager){src=abs(src);return'<div class="im"><svg aria-hidden="true"><use href="#lap"/></svg><img src="'+src+'" alt="" '+(eager?'loading="eager"'+(eager>1?' fetchpriority="high"':''):'loading="lazy"')+' decoding="async" onerror="this.remove()"></div>'}
/* Checks Before Purchase: the same short checklist on every laptop (replaces the old price range tab). The first item links to the battery health post on the blog. */
function checksUI(){
 return'<div class="ck"><h4>Checks before buy</h4><ul>'
  +'<li>Check battery health and charging. <a href="/blog/check-battery-health">How to check battery health</a></li>'
  +'<li>Test the keyboard, screen, webcam, and ports.</li>'
  +'<li>Confirm the exact processor and RAM.</li>'
  +'<li>Check Wi-Fi and speaker functionality.</li>'
  +'<li>Ask about warranty, returns, and repairs.</li></ul></div>'}
function panel(p,k){
 if(k==="pc")return'<div class="pc"><div><h4>Pros</h4><ul class="pros">'+p.pro.map(function(x){return"<li>"+x+"</li>"}).join("")+'</ul></div><div><h4>Cons</h4><ul class="cons">'+p.con.map(function(x){return"<li>"+x+"</li>"}).join("")+'</ul></div></div>';
 if(k==="sp"){var L=["Screen","Memory","Storage","Processor","Graphics"];return"<table>"+L.map(function(l,i){return"<tr><td>"+l+"</td><td>"+p.s[i]+"</td></tr>"}).join("")+"<tr><td>Condition</td><td>"+p.c+"</td></tr></table>"}
 return checksUI()}

function seg(items,key,id){return'<div class="fsel"><button type="button" class="fsel-btn" aria-haspopup="true" aria-expanded="false">'+st[key]+'</button><div class="seg" role="group">'+items.map(function(v){return'<button class="btn'+(st[key]===v?" on":"")+'" data-k="'+key+'" data-v="'+v+'">'+v+"</button>"}).join("")+"</div></div>"}
/* mobile: the condition trigger opens a small list; clicking elsewhere or pressing Escape closes it */
document.addEventListener("click",function(e){var o=document.querySelector(".fsel.open");if(o&&!o.contains(e.target)){o.classList.remove("open");o.querySelector(".fsel-btn").setAttribute("aria-expanded","false")}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){var o=document.querySelector(".fsel.open");if(o){o.classList.remove("open");o.querySelector(".fsel-btn").setAttribute("aria-expanded","false")}}});
/* BUDGET: the choices come from the laptops on this page. The highest choice is the priciest laptop here (rounded up), so it shows everything; it is picked when the page opens. There is no "Any budget". */
function budTiers(){
 var L=P.filter(function(p){return here(p)&&capOk(p)&&(!cat||(cat[3]?p.o.indexOf(cat[3])>-1:p.u.indexOf(cat[1])>-1))}),
  step=st.cur==="NG"?100000:500,mx=0,mn=1e12;
 L.forEach(function(p){var v=st.cur==="GH"?ep(p)*RATE:ep(p);if(v>mx)mx=v;if(v<mn)mn=v});
 if(!L.length)return[st.cur==="NG"?1000000:9000];
 var top=Math.ceil(mx/step-1e-9)*step,t=[];
 [.5,.7,.85,1].forEach(function(f){var v=Math.round(top*f/step)*step;if(v>=mn&&t.indexOf(v)<0)t.push(v)});
 if(t.indexOf(top)<0)t.push(top);
 return t.sort(function(x,y){return x-y})}
function budgetSel(){var o=budTiers().map(function(v){return[v,"Under "+fmt(v)]});
 return'<select id="budget" aria-label="Budget">'+o.map(function(x){return'<option value="'+x[0]+'"'+(st.bud===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")+"</select>"}

function bindMore(){
 var b=$("more"),d=$("deals");
 b.onclick=function(e){
  var r=b.getBoundingClientRect(),z=Math.max(r.width,r.height)*2,x=e.detail?e.clientX-r.left:r.width/2,y=e.detail?e.clientY-r.top:r.height/2,rp=document.createElement("span");
  rp.className="rp";rp.style.cssText="width:"+z+"px;height:"+z+"px;left:"+(x-z/2)+"px;top:"+(y-z/2)+"px";b.appendChild(rp);setTimeout(function(){rp.remove()},700);
  moreOpen=!moreOpen;b.setAttribute("aria-expanded",moreOpen);d.classList.toggle("open",moreOpen);
  var l=b.querySelector(".lbl");l.textContent=moreOpen?"View Less":"View More";l.classList.remove("swap");void l.offsetWidth;l.classList.add("swap");
  if(moreOpen)setTimeout(function(){d.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})},350)}}
function home(){
 $("app").innerHTML='<section class="hero"><div><h1>Find the right laptop for what you do.</h1><p>Pick how you will use it. We show the laptops that fit, what is good and bad about each, and where to buy.</p><a class="btn dark" href="/all">Browse all laptops</a></div>'+img("images/hero.jpg",2)+'</section>'
 +topDeals()+'<h2>Choose your use</h2><div class="grid g1">'+CATS.map(function(c){return'<a class="card" href="/'+c[0]+'">'+img("images/"+c[0]+".jpg",1)+'<h3>Best Laptops for '+c[1]+"</h3></a>"}).join("")+'<a class="card" href="/all">'+img("images/all.jpg",1)+"<h3>All laptops</h3></a></div>"
 +'<div class="more"><button class="btn dark more-btn" id="more" aria-expanded="'+moreOpen+'" aria-controls="deals"><span class="lbl">'+(moreOpen?"View Less":"View More")+'</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div>'
 +'<div class="deals'+(moreOpen?" open":"")+'" id="deals"><div class="deals-in"><h2>Deals by system</h2><div class="grid">'+DEALS.map(function(c){return'<a class="card" href="/'+c[0]+'">'+dealImg(c)+"<h3>"+c[1]+"</h3></a>"}).join("")+"</div></div></div>";
 bindMore();
 document.title="getpcnow – find the right laptop at the right price"}

function tips(){
 $("app").innerHTML='<section class="page"><a class="back" href="/">← Home</a><h1>Buying used? Check these first</h1><p>A little caution goes a long way.</p><ol class="tips"><li>Meet in a public place and test the laptop before paying.</li><li>Check battery health and charge cycles.</li><li>Look for dead pixels, a loose hinge and keyboard faults.</li><li>Confirm the serial number matches the box or the sticker.</li><li>Never send money before you have seen the laptop.</li></ol></section>';
 document.title="Buying used – getpcnow"}

function list(){
 var L=P.filter(function(p){return here(p)&&capOk(p)&&(!cat||(cat[3]?p.o.indexOf(cat[3])>-1:p.u.indexOf(cat[1])>-1))&&(st.cond==="All"||p.c===st.cond)&&(!st.bud||ep(p)<=budN())});
 L.sort(function(a,b){return st.sort==="low"?ep(a)-ep(b):st.sort==="high"?ep(b)-ep(a):st.sort==="deal"?dk(b)-dk(a):ep(a)-ep(b)});
 var nd=L.filter(function(p){return offerFor(p)}).length;
 $("count").textContent=L.length+(L.length===1?" laptop":" laptops")+(nd?" · "+nd+" on offer":"");
 var box=$("items");box.innerHTML=L.length?"":'<div class="item"><div class="top" style="grid-template-columns:1fr"><div><h3 class="name">No laptops match yet</h3><p class="spec">Try a higher budget or set condition to All.</p></div></div></div>';
 L.forEach(function(p){var i=P.indexOf(p),o=open[i],el=document.createElement("article"),ofr=offerFor(p);el.className="item";
  var sellers=sellersHtml(p);
  el.innerHTML='<div class="top"><a class="imlink" href="/laptop/'+slug(p.n)+'" aria-label="View '+p.n+'">'+lapImg(p.n)+'</a><div><h3 class="name"><a class="nl" href="/laptop/'+slug(p.n)+'">'+p.n+'</a></h3><p class="spec">'+p.s.join(" | ")+'</p><div class="tags">'+p.u.map(function(u){return'<span class="tag">'+u+"</span>"}).join("")+'</div><div class="tabs">'+[["pc","Pros and cons"],["sp","Specs"],["ck","Checks before buy"]].map(function(t){return'<button class="tab" data-k="'+t[0]+'" aria-expanded="'+(o===t[0])+'">'+t[1]+"</button>"}).join("")+'</div></div>'
  +'<div class="buy"><span class="b'+(ofr?" sale":p.deal?" deal":cc(p))+'">'+(ofr?ofr.pct+"% off":p.deal?"Good deal":p.c)+'</span><div class="price">'+(ofr?fmt(ofr.now)+'<small><s>'+fmt(ofr.was)+'</s> · Save '+fmt(ofr.was-ofr.now)+'<br>'+ofr.src+' · '+p.c+(ofr.upd?' · checked '+when(ofr.upd):'')+(ofr.test?' · SAMPLE':'')+'</small>':money(pt(p)))+'</div><div class="btns">'+sellers+'</div>'+buyNote(p)+'</div></div>'
  +(o?'<div class="panel">'+panel(p,o)+"</div>":"");
  el.querySelectorAll(".tab").forEach(function(b){b.onclick=function(){open[i]=open[i]===b.dataset.k?null:b.dataset.k;list()}});
  box.appendChild(el)})}

/* LEFT PANEL on every category page ("Select use"): jump straight to another use without going home.
   Uses come from CATS in data.js, plus All laptops. "Previous use" goes back to the use you were on before this one. */
function isUse(c){return c[0]==="all"||CATS.some(function(x){return x[0]===c[0]})}
function useName(c){return c[0]==="all"?"All laptops":c[1]}
function useSide(c){
 var U=CATS.map(function(x){return[x[0],x[1]]}).concat([["all","All laptops"]]);
 return'<aside class="side" aria-label="Select use"><h2 class="side-t">Select use</h2><div class="uses">'
  +U.map(function(u){var on=u[0]===c[0];return'<a class="use'+(on?" on":"")+'" href="/'+u[0]+'"'+(on?' aria-current="page"':"")+">"+u[1]+"</a>"}).join("")+"</div>"
  +(prevUse?'<a class="btn prev" href="/'+prevUse[0]+'" title="Back to '+useName(prevUse)+'">← Previous use</a>':'<span class="btn prev off" aria-disabled="true">← Previous use</span>')+"</aside>"}

function category(c){
 if(!lastCat||c[0]!==lastCat[0]){st.sort="low";st.bud=0;if(lastCat&&isUse(lastCat))prevUse=lastCat}lastCat=c;
 cat=c[0]==="all"?null:c;var t=cat?(c[3]?c[1]:"Best Laptops for "+c[1]):"All laptops";
 var BT=budTiers();if(BT.indexOf(st.bud)<0)st.bud=BT[BT.length-1];
 $("app").innerHTML='<section class="page"><a class="back" href="/">← All categories</a><h1>'+t+'</h1><p>'+c[2]+'</p><div class="cat-layout">'+useSide(c)+'<div class="cat-main"><div class="filters">'+seg(["All","New","Used","Refurbished"],"cond")+budgetSel()
 +'<select id="sort" aria-label="Sort"><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="deal">Best deals</option></select></div><p class="count" id="count"></p><div id="items"></div></div></div></section>';
 $("sort").value=st.sort;
 var fs=document.querySelector(".fsel"),fb=fs&&fs.querySelector(".fsel-btn");
 if(fb)fb.onclick=function(){var o=fs.classList.toggle("open");fb.setAttribute("aria-expanded",o?"true":"false")};
 $("budget").onchange=function(){st.bud=+this.value;list()};$("sort").onchange=function(){st.sort=this.value;list()};
 document.querySelectorAll("[data-k=cond]").forEach(function(b){b.onclick=function(){st.cond=b.dataset.v;category(c)}});
 document.title=t+" – getpcnow";list()}
function rateOf(k,v){var n=parseFloat(v);return k==="r"?(n>=16?3:n>=8?2:1):k==="s"?(n*(/TB/i.test(v)?1000:1)>=1000?3:n*(/TB/i.test(v)?1000:1)>=512?2:1):((k==="c"?RCPU:RGPU)[v]||2)}
function pf(n){return'<span class="pf pf'+n+'" title="Performance rating">'+RL[n]+"</span>"}
function variants(p){var b=p.s,o=offerFor(p),base=pt(p),gh=st.cur==="GH",l=[{r:b[1],s:b[2],c:b[3],g:b[4],t:o?o.nowN:base,base:1,o:o}];
 (VARS[p.n]||[]).forEach(function(a){var t=gh?Math.round(base*RATE*a[4]/10)*10/RATE:Math.round(base*a[4]/1000)*1000;l.push({r:a[0],s:a[1],c:a[2],g:a[3],t:t,was:a[5]?(gh?Math.round(t*RATE/0.9/10)*10/RATE:Math.round(t/0.9/1000)*1000):0})});return l}
var DV={n:"",open:false,sort:"low",sel:{c:[],g:[],r:[],s:[]},pc:{}};
function vkey(v){return[v.r,v.s,v.c,v.g].join("|")}
var PCI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v8M8 7h8M8 18h8"/></svg>';
function vrow(p,v){
 var key=vkey(v),on=DV.pc[key],
 lbl=v.o?v.o.pct+"% off":v.was?"On Sale":(v.base&&p.deal)?"Great Deal":p.c,
 cls=v.o||v.was?" sale":(v.base&&p.deal)?" deal":cc(p),
 sellers=sellersHtml(p,v);
 return'<article class="vr"><div class="vi">'+lapImg(p.n)+'</div><div class="vm"><h3>'+p.n+'</h3><div class="chips"><span>'+v.r+"</span><span>"+v.s+"</span><span>"+v.c+"</span><span>"+v.g+'</span></div>'
  +'<button class="tab" data-a="pc" data-k="'+key+'" aria-expanded="'+!!on+'">'+PCI+"Pros and cons</button>"
  +(on?panel(p,"pc"):"")+"</div>"
  +'<div class="vb"><span class="b'+cls+'">'+lbl+'</span><div class="vp"><b class="price">'+(v.o?fmt(v.o.now):money(v.t))+"</b>"+(v.o?"<s>"+fmt(v.o.was)+"</s><em>Save "+fmt(v.o.was-v.o.now)+"</em>"+(v.o.test?"<em>Sample offer</em>":""):v.was?"<s>"+money(v.was)+"</s><em>Save "+money(v.was-v.t)+"</em>":"")+'</div><div class="btns"><div class="sl">'+sellers+'</div></div>'+buyNote(p)+'</div></article>'}
function vrender(p){
 var all=variants(p),G=[["c","Processor","cpu"],["g","GPU","gpu"],["r","RAM","ram"],["s","Storage","storage"]],any=false;
 var list=all.filter(function(v){return G.every(function(g){return!DV.sel[g[0]].length||DV.sel[g[0]].indexOf(v[g[0]])>-1})}).sort(function(a,b){return DV.sort==="low"?a.t-b.t:b.t-a.t});
 G.forEach(function(g){if(DV.sel[g[0]].length)any=true});
 $("vw").className="vw"+(DV.open?" cfg-open":"");$("cfg").hidden=!DV.open;
 $("cfgb").setAttribute("aria-expanded",DV.open);
 $("cfg").innerHTML=G.map(function(g){var u=[];all.forEach(function(v){if(u.indexOf(v[g[0]])<0)u.push(v[g[0]])});
  return'<div class="cg"><h4>'+dico(g[2])+g[1]+"</h4>"+u.map(function(o){return'<button class="opt'+(DV.sel[g[0]].indexOf(o)>-1?" on":"")+'" data-a="opt" data-g="'+g[0]+'" data-v="'+o+'" aria-pressed="'+(DV.sel[g[0]].indexOf(o)>-1)+'">'+o+"</button>"}).join("")+"</div>"}).join("")+(any?'<button class="clr" data-a="clr">Clear choices</button>':"");
 $("vlist").innerHTML=list.length?list.map(function(v){return vrow(p,v)}).join(""):'<div class="vempty">No configuration matches those choices. <button class="clr" data-a="clr">Clear choices</button></div>'}
function accRows(p){
 var vs=variants(p),b=p.s;
 function others(k,std){var u=[];vs.forEach(function(v){if(v[k]!==std&&u.indexOf(v[k])<0)u.push(v[k])});return u.length?"<p>Also available: "+u.join(", ")+"</p>":""}
 function part(k,std,what){return"<p>Standard: "+std+"</p>"+others(k,std)}
 return[["Display",0,"<p>Screen size: "+b[0]+"</p>"],
  ["Processor",rateOf("c",b[3]),part("c",b[3])],
  ["Memory",rateOf("r",b[1]),part("r",b[1])],
  ["Storage",rateOf("s",b[2]),part("s",b[2])],
  ["Graphics",rateOf("g",b[4]),part("g",b[4])],
  ["Network",0,"<p>"+(p.net||"Wi-Fi and Bluetooth details have not been added for this laptop yet.")+"</p>"],
  ["Others",0,"<p>Condition: "+p.c+"</p><p>Best for: "+p.u.join(", ")+"</p><p>Typical price: "+money(pt(p))+"</p>"]]}
function detail(p){
 if(DV.n!==p.n)DV={n:p.n,open:false,sort:"low",sel:{c:[],g:[],r:[],s:[]},pc:{}};
 var sellers=sellersHtml(p),ofr=offerFor(p);
 var C=[["screen","Screen Size",p.s[0]],["ram","Memory (RAM)",p.s[1]],["storage","Storage",p.s[2]],["cpu","Processor",p.s[3]],["gpu","Graphics",p.s[4]],["tag","Condition",p.c],["users","Best For",p.u.join(", ")]];
 var chev='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
 $("app").innerHTML='<section class="page"><a class="back" href="/'+(lastCat?lastCat[0]:"all")+'">← Back to laptops</a>'
  +'<div class="dz">'+lapImg(p.n)+'<div><h1>'+p.n+'</h1><p class="lead">A '+p.c.toLowerCase()+' laptop that suits '+p.u.join(", ").replace(/, ([^,]*)$/," and $1")+'.</p>'
  +'<button class="rm" id="rm" aria-expanded="false" aria-controls="rmb">Read More '+chev+'</button><div class="rmb" id="rmb" hidden>'+panel(p,"pc")+'</div>'
  +'<div class="dlinks"><a href="https://www.youtube.com/results?search_query='+encodeURIComponent(p.n+" review")+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4.5"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>Watch Review</a></div>'
  +'<div class="dbuy">'+(ofr?'<span class="b sale">'+ofr.pct+'% off</span><div class="dprice"><b class="price">'+fmt(ofr.now)+'</b><small><s>'+fmt(ofr.was)+'</s> · Save '+fmt(ofr.was-ofr.now)+' · '+ofr.src+(ofr.test?' · SAMPLE':'')+'</small></div>':'<span>Estimated price</span><b class="price">'+money(pt(p))+'</b>')+'<div class="btns">'+sellers+'</div>'+buyNote(p)+'</div></div></div>'
  +'<div class="sg">'+C.map(function(c){return'<div class="sc"><div class="ic">'+dico(c[0])+"</div><small>"+c[1]+"</small><b>"+c[2]+"</b></div>"}).join("")+"</div>"
  +'<div class="dsec"><h2>Best Prices &amp; Deals</h2><div class="vt"><button class="btn dark" id="cfgb" aria-expanded="false" aria-controls="cfg">'+SLID+'Config</button></div>'
  +'<div class="vw" id="vw"><aside class="cp" id="cfg" hidden></aside><div id="vlist"></div></div></div>'
  +'<div class="dsec"><h2>Details</h2><div class="acc">'+accRows(p).map(function(r){return"<details><summary>"+r[0]+(r[1]?pf(r[1]):"")+'</summary><div class="ab">'+r[2]+"</div></details>"}).join("")+'</div><p class="note">Performance ratings are our own simple estimate of each part compared with the other laptops on this site.</p></div>'
  +'<div class="dsec"><h2>Pros and cons</h2>'+panel(p,"pc")+"</div></section>";
 $("rm").onclick=function(){var o=this.getAttribute("aria-expanded")!=="true";this.setAttribute("aria-expanded",o);$("rmb").hidden=!o};
 $("cfgb").onclick=function(){DV.open=!DV.open;vrender(p)};
  $("vw").onclick=function(e){var t=e.target.closest("[data-a]");if(!t)return;var a=t.dataset.a;
  if(a==="opt"){var l=DV.sel[t.dataset.g],i=l.indexOf(t.dataset.v);i>-1?l.splice(i,1):l.push(t.dataset.v)}
  else if(a==="clr"){DV.sel={c:[],g:[],r:[],s:[]}}
  else if(a==="pc"){DV.pc[t.dataset.k]=!DV.pc[t.dataset.k]}
  vrender(p)};
 vrender(p);
 document.title=p.n+" – getpcnow"}

/* ---- routing: real URLs (/all, /laptop/acer-nitro-5, /blog/ram-8-vs-16) using the History API ---- */
var SITE="https://getpcnow.shop",DESC0="Find the best laptop deals in Nigeria and Ghana. Compare prices from Jiji and see discounts first.",ROUTES=[];
/* ROUTES: other scripts (blog.js) add a function here. It gets the path (like "blog/ram-8-vs-16"), draws the page and returns {d:description,noindex:bool}, or returns false if the path is not theirs. */
function seo(desc,noindex){ /* keeps canonical, description and robots right for the page on screen */
 var path=location.pathname.replace(/\/+$/,"")||"/";
 var c=document.querySelector('link[rel="canonical"]');if(!c){c=document.createElement("link");c.rel="canonical";document.head.appendChild(c)}
 c.href=SITE+(noindex?"/":path);
 var m=document.querySelector('meta[name="description"]');if(m)m.setAttribute("content",desc||DESC0);
 var r=document.querySelector('meta[name="robots"]');
 if(noindex){if(!r){r=document.createElement("meta");r.name="robots";document.head.appendChild(r)}r.setAttribute("content","noindex")}else if(r)r.remove()}
function route(){
 var h=location.pathname.replace(/^\/+|\/+$/g,""),d=DESC0,bad=false,x=false;
 $("NG").className="btn"+(st.cur==="NG"?" on":"");$("GH").className="btn"+(st.cur==="GH"?" on":"");
 for(var i=0;i<ROUTES.length&&!x;i++)x=ROUTES[i](h);
 if(x){seo(x.d,x.noindex);return}
 if(!ROUTES.length&&/^blog(\/|$)/.test(h))return; /* blog.js loads right after this file and draws the blog pages */
 if(!h)home();
 else if(h==="unsubscribe"){unsubPage();d="Unsubscribe from getpcnow new laptop emails.";bad=true}
 else if(h==="tips"){tips();d="Simple checks before you buy a used or refurbished laptop: battery, screen, keyboard, serial number and safe payment."}
 else if(h==="all"){category(["all","","Every laptop we track, in one list."]);d="Every laptop we track in Nigeria and Ghana in one list, with prices, discounts and where to buy."}
 else if(h.indexOf("laptop/")===0){var q=P.filter(function(x){return slug(x.n)===h.slice(7)})[0];if(q){detail(q);d=q.n+": specs, pros and cons, checks before you buy and where to buy in Ghana and Nigeria."}else{home();bad=true}}
 else{var c=CATS.concat(DEALS).filter(function(x){return x[0]===h})[0];if(c){category(c);d=c[2]||d}else{home();bad=true}}
 seo(d,bad)}
function go(u){history.pushState(null,"",u);route();window.scrollTo(0,0)}
/* internal links change the page without a reload */
document.addEventListener("click",function(e){
 if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 var a=e.target.closest&&e.target.closest("a[href]");
 if(!a||a.target||a.hasAttribute("download"))return;
 var u=a.getAttribute("href");
 if(u.charAt(0)!=="/"||u.charAt(1)==="/"||/\.[a-z0-9]+$/i.test(u))return; /* not a page of ours (file, other site) */
 e.preventDefault();
 if(u===location.pathname)window.scrollTo(0,0);else go(u)});
window.addEventListener("popstate",function(){route();window.scrollTo(0,0)});
/* old links like getpcnow.shop/#/laptop/x or /#/post/x still work: turn them into the new address */
(function(){var m=location.hash.match(/^#\/(.*)$/);if(m)history.replaceState(null,"","/"+m[1].replace(/^post\//,"blog/"))})();
["NG","GH"].forEach(function(k){$(k).onclick=function(){picked=k;try{localStorage.setItem("country",k)}catch(e){}setCountry(k)}});
function setCountry(k){if(st.cur!==k)st.bud=0;st.cur=k;hist();route()}
/* First-time visitors: check the country online and switch if the first guess was wrong. */
if(!picked)fetch("https://api.country.is/").then(function(r){return r.json()}).then(function(d){var k=d.country;if(!picked&&(k==="NG"||k==="GH")&&k!==st.cur)setCountry(k)}).catch(function(){});
function footer(){
 var q=[["Home","/"],["All laptops","/all"],["Buying used","/tips"]],
 d=DEALS.map(function(c){return[c[1],"/"+c[0]]});
 function col(t,a){return"<div><h4>"+t+'</h4><ul>'+a.map(function(x){return'<li><a href="'+x[1]+'">'+x[0]+"</a></li>"}).join("")+"</ul></div>"}
 var soc=SOCIALS.map(function(x){var live=!!x.url,mail=/^mailto:/.test(x.url);
  return'<li><a href="'+(live?x.url:"#")+'"'+(live&&!mail?' target="_blank" rel="noopener noreferrer"':"")+(live?"":' data-soon="'+x.label+'"')+' aria-label="'+x.label+(live&&!mail?" (opens in a new tab)":"")+'">'+ICO[x.k]+"<span>"+x.label+"</span></a></li>"}).join("");
 $("foot").innerHTML='<div class="wrap"><div class="foot-grid"><div class="foot-brand"><a class="foot-logo" href="/" aria-label="getpcnow home"><div><span>get</span><span><b>pc</b></span><span>now</span></div></a></div>'
  +col("Quick Links",q)+col("Deals by system",d)+'<div><h4>Get In Touch</h4><ul>'+soc+"</ul></div></div>"
  +'<div class="foot-note"><span>Prices are ballpark figures from Jiji listings and change often. Check the seller page before you pay.</span><button class="to-top" id="top" aria-label="Back to top"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></div></div>';
 $("foot").onclick=function(e){var a=e.target.closest("a[data-soon]");if(a){e.preventDefault();toast(a.getAttribute("data-soon")+" is coming soon")}};
 $("top").onclick=function(){window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}}
footer();
route();
