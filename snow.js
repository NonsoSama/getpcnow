/* getpcnow snow: falling flakes, snow piled on cards, and an on/off button.
   To remove after the season, delete the <script src="/snow.js"> line. */
(function(){
  var PILE_ON=".card";          /* which boxes collect snow */
  var KEY="gpn-snow", calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saved=null; try{saved=localStorage.getItem(KEY)}catch(e){}
  var on=saved?saved==="1":!calm;

  var css=document.createElement("style");
  css.textContent=
    "#snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:45}"+
    PILE_ON+"{position:relative}"+
    ".card>svg.snowcap{position:absolute;left:6px;top:-13px;width:calc(100% - 12px);height:28px;overflow:visible;pointer-events:none;z-index:3;filter:drop-shadow(0 2px 2px rgba(40,80,120,.25))}"+
    "html.snow-off #snow,html.snow-off .snowcap{display:none}"+
    "#snowBtn{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:46;width:44px;height:44px;border-radius:50%;border:1.5px solid #b9cfe4;background:#f4f8fc;color:#1873cc;font-size:22px;cursor:pointer}"+
    "html.snow-off #snowBtn{opacity:.55}";
  document.head.appendChild(css);

  var cv=document.createElement("canvas"); cv.id="snow"; cv.setAttribute("aria-hidden","true");
  var btn=document.createElement("button"); btn.id="snowBtn"; btn.type="button"; btn.textContent="\u2744\uFE0E";
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx=cv.getContext("2d"), W, H, flakes=[], raf=0, last=0;

  function rnd(a,b){return a+Math.random()*(b-a)}
  function size(){
    var d=window.devicePixelRatio||1; W=innerWidth; H=innerHeight;
    cv.width=W*d; cv.height=H*d; ctx.setTransform(d,0,0,d,0,0);
    var n=Math.min(120,Math.round(W/12));
    flakes=[]; while(n--)flakes.push({x:rnd(0,W),y:rnd(0,H),r:rnd(1,3.2),p:rnd(0,6.3)});
  }
  function draw(t){
    var dt=Math.min((t-last)/1000,.05)||0; last=t;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle="#fff"; ctx.strokeStyle="rgba(120,165,210,.7)"; ctx.lineWidth=.8;
    flakes.forEach(function(f){
      f.y+=(18+f.r*14)*dt; f.x+=Math.sin(t/1200+f.p)*12*dt;
      if(f.y>H+4){f.y=-4; f.x=rnd(0,W)}
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,6.3); ctx.fill(); ctx.stroke();
    });
    raf=requestAnimationFrame(draw);
  }

  /* a different lumpy pile for every card */
  function cap(card){
    if(card.querySelector(":scope>.snowcap"))return;
    var d="M0 16 Q2 9 12 10", x=12;
    while(x<288){var w=Math.min(rnd(24,56),288-x); d+=" Q"+(x+w/2)+" "+rnd(-1,9)+" "+(x+w)+" "+rnd(7,11); x+=w}
    d+=" Q298 9 300 16";
    for(x=300;x>0;){var s=Math.min(rnd(25,55),x); d+=" Q"+(x-s/2)+" "+rnd(14,25)+" "+(x-s)+" "+(x-s>0?rnd(14,17):16); x-=s}
    var svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("class","snowcap"); svg.setAttribute("viewBox","0 0 300 28");
    svg.setAttribute("preserveAspectRatio","none"); svg.setAttribute("aria-hidden","true");
    svg.innerHTML='<path d="'+d+'Z" fill="#f4f8fc"/>';
    card.appendChild(svg);
  }
  function capAll(){document.querySelectorAll(PILE_ON).forEach(cap)}

  function apply(){
    document.documentElement.classList.toggle("snow-off",!on);
    btn.setAttribute("aria-pressed",on); btn.title=on?"Turn snow off":"Turn snow on";
    btn.setAttribute("aria-label","Snow"); 
    cancelAnimationFrame(raf); if(on){last=performance.now(); raf=requestAnimationFrame(draw)}
  }
  btn.onclick=function(){on=!on; try{localStorage.setItem(KEY,on?"1":"0")}catch(e){} apply()};

  addEventListener("resize",size);
  new MutationObserver(capAll).observe(document.body,{childList:true,subtree:true}); /* cards that load later */
  size(); capAll(); apply();
})();
