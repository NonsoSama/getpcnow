/* getpcnow buying disclaimer. Floats at the bottom on every page until closed. */
(function(){
 var KEY="gpnDisclaimerClosed";
 try{if(sessionStorage.getItem(KEY))return}catch(e){}
 var css=
 "#gpnd{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:45;box-sizing:border-box;width:min(960px,calc(100% - 32px));display:flex;align-items:center;gap:22px;padding:18px 56px 18px 24px;border-radius:20px;overflow:hidden;color:#fff;background:linear-gradient(110deg,#1e90ff,#1873cc 55%,#0f57b0);box-shadow:0 10px 40px rgba(30,144,255,.45);font-family:'DM Sans',system-ui,sans-serif;animation:gpnd-in .45s ease both}"+
 "#gpnd h2{margin:0 0 4px;font:800 22px/1.2 Manrope,system-ui,sans-serif;color:#fff}"+
 "#gpnd p{margin:0;font-size:14px;line-height:1.45;color:#fff}"+
 "#gpnd .t{flex:1;min-width:0;position:relative}"+
 "#gpnd .art{flex:none;width:92px;height:84px;position:relative}"+
 "#gpnd .go{flex:none;position:relative;background:#fff;color:#0f57b0;border-radius:10px;padding:11px 16px;font-weight:700;font-size:14px;text-decoration:none;white-space:nowrap}"+
 "#gpnd .go:hover{background:#e6f2ff}"+
 "#gpnd .x{position:absolute;top:10px;right:10px;width:32px;height:32px;border:0;border-radius:10px;background:rgba(255,255,255,.18);color:#fff;cursor:pointer;display:grid;place-items:center;padding:0}"+
 "#gpnd .x:hover{background:rgba(255,255,255,.32)}"+
 "#gpnd a:focus-visible,#gpnd button:focus-visible{outline:3px solid #ffd45b;outline-offset:2px}"+
 "body.gpnd-on{padding-bottom:calc(var(--gpnd-h,0px) + 24px)}"+
 "body.gpnd-on.gpnd-tight .to-top,body.gpnd-on #toast{bottom:calc(var(--gpnd-h,0px) + 28px)}"+
 "@keyframes gpnd-in{from{opacity:0;transform:translate(-50%,24px)}to{opacity:1;transform:translate(-50%,0)}}"+
 "@media (max-width:760px){#gpnd{flex-direction:column;align-items:flex-start;gap:10px;padding:14px 16px}#gpnd .art{display:none}#gpnd h2{font-size:17px;padding-right:38px}#gpnd p{font-size:13px}#gpnd .go{padding:8px 12px;font-size:13px}}"+
 "@media (prefers-reduced-motion:reduce){#gpnd{animation:none}}";
 var art='<svg class="art" viewBox="0 0 92 84" aria-hidden="true">'+
  '<path d="M4 70C10 30 40 4 88 14" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="4 5"/>'+
  '<g transform="rotate(-8 46 44)"><rect x="17" y="19" width="58" height="58" rx="14" fill="#b9dcff"/><rect x="15" y="14" width="58" height="58" rx="14" fill="#fff"/>'+
  '<path d="M44 24l17 6v12c0 11-7 18-17 22-10-4-17-11-17-22V30z" fill="#1e90ff"/><path d="M36 43l6 6 11-12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>'+
  '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="68" y="2" width="18" height="12" rx="2"/><path d="M65 18h24"/></g></svg>';
 var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
 var el=document.createElement("aside");el.id="gpnd";el.setAttribute("aria-label","Buying disclaimer");
 el.innerHTML=art+
  '<div class="t"><h2>Check before you pay</h2><p>Confirm the specs with the seller and follow Jiji’s safety tips. We only link you to deals we think are worth it, and we are not liable for any loss or mishap.</p></div>'+
  '<a class="go" href="/tips">Buying checklist</a>'+
  '<button class="x" type="button" aria-label="Close disclaimer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
 document.body.appendChild(el);document.body.classList.add("gpnd-on");
 var moved=[];
 function reset(){moved.forEach(function(m){m[0].style.bottom=m[1]});moved=[]}
 /* Lift any small floating button in the bottom-left corner (the snow button) above the banner. */
 function lift(){
  reset();
  var left=(window.innerWidth-el.offsetWidth)/2,tight=left<68; /* true when the banner reaches the corner buttons */
  document.body.classList.toggle("gpnd-tight",tight);
  if(!tight)return;
  [].forEach.call(document.body.getElementsByTagName("*"),function(n){
   if(n===el||el.contains(n)||getComputedStyle(n).position!=="fixed")return;
   var r=n.getBoundingClientRect();
   if(!r.width||r.width>90||r.height>90||r.left>window.innerWidth/4||r.right<=left||r.bottom<window.innerHeight-140)return;
   moved.push([n,n.style.bottom]);n.style.top="auto";n.style.bottom=(el.offsetHeight+28)+"px"})}
 function size(){document.body.style.setProperty("--gpnd-h",el.offsetHeight+"px");lift()}
 size();window.addEventListener("resize",size);setTimeout(lift,800);setTimeout(lift,2500);
 el.querySelector(".x").onclick=function(){reset();el.remove();document.body.classList.remove("gpnd-on","gpnd-tight");window.removeEventListener("resize",size);try{sessionStorage.setItem(KEY,"1")}catch(e){}};
})();
