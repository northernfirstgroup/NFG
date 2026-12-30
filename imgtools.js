function keyOut(c,tol,all){
  var w=c.width,h=c.height,x=c.getContext('2d',{willReadFrequently:true}),id=x.getImageData(0,0,w,h),d=id.data,i,xx,yy;
  var rs=[],gs=[],bs=[],sx=Math.max(1,w>>6),sy=Math.max(1,h>>6);
  function samp(px,py){var o=(py*w+px)*4;if(d[o+3]>200){rs.push(d[o]);gs.push(d[o+1]);bs.push(d[o+2]);}}
  for(xx=0;xx<w;xx+=sx){samp(xx,0);samp(xx,h-1);}for(yy=0;yy<h;yy+=sy){samp(0,yy);samp(w-1,yy);}
  if(rs.length<4)return c;
  function med(a){a.sort(function(p,q){return p-q;});return a[a.length>>1];}
  var br=med(rs),bg=med(gs),bb=med(bs),seen=new Uint8Array(w*h),st=[],cut=0;
  function ok(p){var o=p*4;return d[o+3]<20||(Math.abs(d[o]-br)<tol&&Math.abs(d[o+1]-bg)<tol&&Math.abs(d[o+2]-bb)<tol);}
  function push(p){if(!seen[p]&&ok(p)){seen[p]=1;st.push(p);}}
  for(xx=0;xx<w;xx++){push(xx);push((h-1)*w+xx);}for(yy=0;yy<h;yy++){push(yy*w);push(yy*w+w-1);}
  while(st.length){var p=st.pop(),px=p%w,py=(p/w)|0;if(px>0)push(p-1);if(px<w-1)push(p+1);if(py>0)push(p-w);if(py<h-1)push(p+w);}
  for(i=0;i<w*h;i++)if(seen[i])cut++;
  if(cut>w*h*.97)return c;
  if(all){for(i=0;i<w*h;i++){var q=i*4,dd=Math.max(Math.abs(d[q]-br),Math.abs(d[q+1]-bg),Math.abs(d[q+2]-bb)),al=Math.max(0,Math.min(1,(dd-14)/28))*255;if(al<d[q+3])d[q+3]=al;}}
  else{  for(i=0;i<w*h;i++)if(seen[i])d[i*4+3]=0;
  for(yy=1;yy<h-1;yy++)for(xx=1;xx<w-1;xx++){i=yy*w+xx;if(!seen[i]&&(seen[i-1]||seen[i+1]||seen[i-w]||seen[i+w]))d[i*4+3]=150;}
  }
  x.putImageData(id,0,0);
  var x0=w,y0=h,x1=0,y1=0;
  for(yy=0;yy<h;yy++)for(xx=0;xx<w;xx++)if(d[(yy*w+xx)*4+3]>10){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy;}
  if(x1<=x0||y1<=y0)return c;
  var o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o;
}

function loadImg(f){return new Promise(function(res,rej){var im=new Image(),u=URL.createObjectURL(f);im.onload=function(){URL.revokeObjectURL(u);res(im);};im.onerror=function(){rej(new Error('That file is not a valid image'));};im.src=u;});}
async function prepImage(f,maxW,removeBg,all){
  var im=await loadImg(f),s=Math.min(1,maxW/im.width),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));
  c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);
  if(removeBg)c=keyOut(c,34,all);
  return new Promise(function(res,rej){c.toBlob(function(b){b?res(b):rej(new Error('Could not process that image'));},'image/png');});
}

function domColor(d){
  var bins=[],i,r,g,b,mx,mn,v,sat,h,k;for(i=0;i<24;i++)bins.push({w:0,r:0,g:0,b:0});
  for(i=0;i<d.length;i+=4){if(d[i+3]<200)continue;r=d[i];g=d[i+1];b=d[i+2];mx=Math.max(r,g,b);mn=Math.min(r,g,b);v=mx/255;sat=mx?(mx-mn)/mx:0;if(sat<.35||v<.25||v>.97)continue;
    if(mx===r)h=((g-b)/(mx-mn)+6)%6;else if(mx===g)h=(b-r)/(mx-mn)+2;else h=(r-g)/(mx-mn)+4;
    k=Math.floor(h*4)%24;bins[k].w+=sat*v;bins[k].r+=r*sat*v;bins[k].g+=g*sat*v;bins[k].b+=b*sat*v;}
  var best=bins.reduce(function(p,c){return c.w>p.w?c:p;},bins[0]);if(best.w<=0)return null;
  function hx(x){x=Math.max(0,Math.min(255,Math.round(x)));return (x<16?'0':'')+x.toString(16);}
  var R=best.r/best.w,G=best.g/best.w,B=best.b/best.w;
  mx=Math.max(R,G,B);mn=Math.min(R,G,B);v=mx/255;sat=mx?(mx-mn)/mx:0;
  if(mx>mn){if(mx===R)h=((G-B)/(mx-mn)+6)%6;else if(mx===G)h=(B-R)/(mx-mn)+2;else h=(R-G)/(mx-mn)+4;}else h=0;
  sat=Math.max(sat,.55);v=Math.max(v,.82);
  function f(n){var k=(n+h)%6;return 255*(v-v*sat*Math.max(0,Math.min(k,4-k,1)));}
  R=f(5);G=f(3);B=f(1);
  return {accent:'#'+hx(R)+hx(G)+hx(B),accent2:'#'+hx(R+(255-R)*.5)+hx(G+(255-G)*.5)+hx(B+(255-B)*.5)};
}
async function livColors(blob){var im=await loadImg(blob),c=document.createElement('canvas'),s=Math.min(1,120/im.width);c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);return domColor(x.getImageData(0,0,c.width,c.height).data);}
