(function(){
var cv=document.getElementById('globe');if(!cv||!cv.getContext)return;
var ctx=cv.getContext('2d'),RAD=Math.PI/180,DL=2.4,ROWS=75,L='AA//8+//n8//+H8P//wEeD///AAmB///+AACAAPf/gAACAABBf4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAQAAAAAAAAAAAAAAGAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAADAAAAAAAAAAAIAAAAAOAAAAAAAAAAACAAAAABwAAAAAAAAAAIDAAAAAA+AAAAAAAAAADAGAAAAAB8AAAAAAAAAADwAAAAAAAfwAAAHAAAAA8fgAAAAAAAf4AAAHwAAAAP/4AAAAAAAD/gAAAfAAAAA//wAAAAAAAB/gAAA/gAAAAf/8AAAAAAAAP+AAAD/GAAAA//wAAAAAAAAf/gAAD/GAAAAf/wIAAAAAAAH/4AAA/4wAAAAf+AAAAAAAAAf/wAAB/8wAAAAfsABAAAAAAA//4AAB/+IAAAAFkAAAAAAAAAf/+AAAP/gAAAAAEgAAAAAAAAD//4AAB/8AAAAAQAQAAAAAAAAf//wAAD/4AAAA4AOEAAAAAAAA///AAAP/wAAACAg8gAAAAAAAB//wAAAf/wAAAGdCgAAAAAAAAB//gAAAf/4AAAM8AAAAAAAAAAA//AAAAf/8AAAMcAAAAAAAAAAA/+AABR//8AAAoMAAAAAAAAAAB/gAAH///8AAAABAAAAAAAAAAV+AAA////4AQCQMAAAAAAAAACAAAAH///4ADAHAgAAAAAAAADwAAAB///9gBwHwgAAAAAAAAPgAAAB///98B4PggAAAAEAAA5AwAAD///38D4+gAAAAAgAAHAQAAAf//9/D/f4AAAAAAAAXAAAAAP//7+H//9AAAAAAAA+CAAAA////P///wAAAAAAAfhAAAAf//+////wAAAAAAB/8AAAB/7/////8AAAAAAD//AAAAfgD////4AAAAAAP/+AAAC8Af///+TAAAAAP/+AAAHAX8///5AAAAAB//4AABw//f///iAAAAD//wAAHVw3///4gAAAD//+AAD/vP///4AAAA//+wAD//////4AAAH//4AAf/////4AAAP/3wAO/////+IAAP/vgAIP///+DAAP+HAARf///4QHv/GAAGf///9A//0iAG////+//////////9////+CAAAD3pHgYP/9AfzwAP5ABA8ADAAB+IAAAXkEAHwAAAAAAA==';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var bin=atob(L),bits=[],i,b;
for(i=0;i<bin.length;i++)for(b=7;b>=0;b--)bits.push((bin.charCodeAt(i)>>b)&1);
var land=[],idx=0,r,k,n,lat,lon;
for(r=0;r<ROWS;r++){lat=-90+DL*(r+.5);n=Math.max(1,Math.floor(360*Math.cos(lat*RAD)/DL+.5));
  for(k=0;k<n;k++){if(bits[idx++]){lon=-180+360*(k+.5)/n;land.push([Math.cos(lat*RAD),Math.sin(lat*RAD),lon*RAD]);}}}
var C=[[51.5,-0.1],[40.4,-3.7],[60.2,24.9],[25.2,55.3],[40.7,-74],[1.35,103.8],[35.7,139.7],[-33.9,151.2],[-26.1,28.2],[-23.5,-46.6],[34,-118.4],[4.7,-74.1],[30,31.2],[19,72.9]];
var RT=[[0,4],[0,3],[1,9],[2,6],[3,5],[5,7],[4,10],[0,8],[1,12],[3,13],[10,6],[11,1],[12,8],[9,11],[2,0]];
function vec(a){var p=a[0]*RAD,l=a[1]*RAD;return [Math.cos(p)*Math.sin(l),Math.sin(p),Math.cos(p)*Math.cos(l)];}
var CV=C.map(vec),N=44,arcs=RT.map(function(rt){
  var a=CV[rt[0]],c=CV[rt[1]],dot=Math.max(-1,Math.min(1,a[0]*c[0]+a[1]*c[1]+a[2]*c[2])),w=Math.acos(dot),sw=Math.sin(w),pts=[],j,t,s1,s2,h,q;
  for(j=0;j<=N;j++){t=j/N;s1=Math.sin((1-t)*w)/sw;s2=Math.sin(t*w)/sw;h=1+0.2*Math.sin(Math.PI*t)*Math.min(1,w/1.1);
    q=[(a[0]*s1+c[0]*s2)*h,(a[1]*s1+c[1]*s2)*h,(a[2]*s1+c[2]*s2)*h];pts.push(q);}
  return pts;});
var rot=5*RAD,tilt=.38,W=0,R=0,cx=0,cy=0,dpr=1,vel=0,drag=false,lastX=0,running=true,t0=performance.now(),last=t0;
function size(){var rc=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(200,Math.round(rc.width*dpr));cv.width=W;cv.height=W;cx=cy=W/2;R=W*.34;if(!running||reduce)draw(t0+9000);}
function tr(v){var x=v[0],y=v[1],z=v[2],c=Math.cos(rot),s=Math.sin(rot),x1=x*c-z*s,z1=x*s+z*c,ct=Math.cos(tilt),st=Math.sin(tilt);return [x1,y*ct-z1*st,y*st+z1*ct];}
function P(v){var q=tr(v);return [cx+R*q[0],cy-R*q[1],q[2],q];}
function draw(now){
  var i,j,p,q,g;ctx.clearRect(0,0,W,W);
  g=ctx.createRadialGradient(cx,cy,R*.9,cx,cy,R*1.45);g.addColorStop(0,'rgba(109,79,194,.38)');g.addColorStop(1,'rgba(109,79,194,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
  g=ctx.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);g.addColorStop(0,'rgba(70,72,160,.55)');g.addColorStop(1,'rgba(13,12,38,.92)');
  ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.5*dpr;ctx.strokeStyle='rgba(143,180,245,.4)';ctx.stroke();
  ctx.lineWidth=dpr;ctx.strokeStyle='rgba(143,180,245,.13)';
  for(i=-180;i<180;i+=30){ctx.beginPath();var on=false;for(j=-90;j<=90;j+=4){p=P([Math.cos(j*RAD)*Math.sin(i*RAD),Math.sin(j*RAD),Math.cos(j*RAD)*Math.cos(i*RAD)]);if(p[2]>0){on?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);on=true;}else on=false;}ctx.stroke();}
  for(i=-60;i<=60;i+=30){ctx.beginPath();on=false;for(j=-180;j<=180;j+=4){p=P([Math.cos(i*RAD)*Math.sin(j*RAD),Math.sin(i*RAD),Math.cos(i*RAD)*Math.cos(j*RAD)]);if(p[2]>0){on?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);on=true;}else on=false;}ctx.stroke();}
  var d=R*.0145,cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(tilt),st=Math.sin(tilt),L0,x,y,z,x1,z1,y1,z2,a;
  ctx.fillStyle='#a9c4ff';
  for(i=0;i<land.length;i++){L0=land[i];x=L0[0]*Math.sin(L0[2]);y=L0[1];z=L0[0]*Math.cos(L0[2]);x1=x*cr-z*sr;z1=x*sr+z*cr;y1=y*ct-z1*st;z2=y*st+z1*ct;
    if(z2>.02){ctx.globalAlpha=.3+.7*Math.pow(z2,.7);ctx.fillRect(cx+R*x1-d/2,cy-R*y1-d/2,d,d);}}
  ctx.globalAlpha=1;ctx.lineCap='round';
  var tm=(now-t0)/1000;
  for(i=0;i<arcs.length;i++){
    var ph=reduce?.75:((tm*.11+i*.37)%1.7),head=Math.min(1,ph),tail=Math.max(0,ph-.55);if(reduce){head=1;tail=0;}
    var a0=Math.floor(tail*N),a1=Math.floor(head*N),prev=null;
    for(j=a0;j<=a1;j++){p=P(arcs[i][j]);
      if(prev&&p[2]>0&&prev[2]>0){a=(j/N-tail)/Math.max(.001,head-tail);ctx.strokeStyle='rgba(215,200,255,'+(.12+.8*a)+')';ctx.lineWidth=(1+1.3*a)*dpr;ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();}
      prev=p;}
    if(!reduce&&ph<1.02&&prev&&prev[2]>0){ctx.shadowColor='#b9a7f0';ctx.shadowBlur=14*dpr;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(prev[0],prev[1],2.6*dpr,0,7);ctx.fill();ctx.shadowBlur=0;}
  }
  for(i=0;i<CV.length;i++){p=P(CV[i]);if(p[2]>.05){var pu=reduce?0:((tm*.8+i*.3)%1);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p[0],p[1],2.2*dpr,0,7);ctx.fill();
    if(!reduce){ctx.strokeStyle='rgba(185,167,240,'+(.6*(1-pu))+')';ctx.lineWidth=dpr;ctx.beginPath();ctx.arc(p[0],p[1],(2+9*pu)*dpr,0,7);ctx.stroke();}}}
}
function loop(now){if(!running){return;}var dt=now-last;last=now;if(!drag){rot+=dt*.000085+vel;vel*=.94;}draw(now);requestAnimationFrame(loop);}
if('ResizeObserver' in window)new ResizeObserver(size).observe(cv);else addEventListener('resize',size);
size();
if(reduce){draw(t0+9000);return;}
cv.addEventListener('pointerdown',function(e){drag=true;lastX=e.clientX;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';});
cv.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-lastX;lastX=e.clientX;rot-=dx*dpr/R*.9;vel=-dx*dpr/R*.04;});
function up(){drag=false;cv.style.cursor='grab';}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function go(on){if(on&&!running){running=true;last=performance.now();requestAnimationFrame(loop);}else if(!on)running=false;}
if('IntersectionObserver' in window)new IntersectionObserver(function(es){go(es[0].isIntersecting&&!document.hidden);},{threshold:0}).observe(cv);
document.addEventListener('visibilitychange',function(){go(!document.hidden);});
requestAnimationFrame(loop);
})();
