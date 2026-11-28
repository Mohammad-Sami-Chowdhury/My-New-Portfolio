"use client";

import { useEffect, useRef } from "react";
import "./sami-glass.css";

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main(){ vUv=aPosition*.5+.5; gl_Position=vec4(aPosition,0.,1.); }
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uResolution,uPointer,uTextureSize;
uniform float uIntensity,uRefraction,uChromatic,uHasBackground,uThickness,uElasticity,uTime,uRoughness;
uniform sampler2D uBackground;
float roundedBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 coverUv(vec2 uv){
 float sa=uResolution.x/max(uResolution.y,1.), ia=uTextureSize.x/max(uTextureSize.y,1.);
 if(sa>ia) uv.y=(uv.y-.5)*ia/sa+.5; else uv.x=(uv.x-.5)*sa/ia+.5;
 return clamp(uv,.001,.999);
}
vec4 bg(vec2 uv){return texture2D(uBackground,coverUv(uv));}
void main(){
 vec2 uv=vUv; float aspect=uResolution.x/max(uResolution.y,1.);
 vec2 p=(uv-.5)*vec2(aspect,1.);
 vec2 pointer=(uPointer-.5)*vec2(aspect,1.);
 float radius=length(p/vec2(max(aspect*.5,.001),.5));
 float edgeProfile=1.-smoothstep(.72,1.,radius);
 float centerProfile=pow(max(0.,1.-radius*radius),1.65);
 float distanceToPointer=length(p-pointer);
 float pressure=exp(-distanceToPointer*5.5);
 // Elastic surface: pointer pressure creates a travelling dent/ridge.
 float wave=sin(distanceToPointer*23.-uTime*5.)*exp(-distanceToPointer*8.);
 float dent=pressure*(.16+wave*.035)*uElasticity;
 float height=centerProfile*uThickness + dent*edgeProfile;
 float epsilon=.003;
 float hx=(pow(max(0.,1.-length((p+vec2(epsilon,0.))/vec2(max(aspect*.5,.001),.5)) ),1.65)-pow(max(0.,1.-length((p-vec2(epsilon,0.))/vec2(max(aspect*.5,.001),.5))),1.65))/(2.*epsilon);
 float hy=(pow(max(0.,1.-length((p+vec2(0.,epsilon))/vec2(max(aspect*.5,.001),.5))),1.65)-pow(max(0.,1.-length((p-vec2(0.,epsilon))/vec2(max(aspect*.5,.001),.5))),1.65))/(2.*epsilon);
 vec2 normal=normalize(vec2(-hx,-hy)+vec2((pointer.x-p.x)*pressure*uElasticity*2.,(pointer.y-p.y)*pressure*uElasticity*2.)+vec2(.0001));
 // Snell-inspired screen-space bend; thickness and curvature control optical strength.
 float ior=1.0+(uThickness*.16);
 vec2 bend=normal*(uRefraction/max(uResolution,vec2(1.)))*edgeProfile*ior;
 bend+=(pointer-p)*(.0025*pressure*uElasticity);
 vec2 dispersion=normal*(uChromatic/max(uResolution,vec2(1.)))*edgeProfile;
 vec2 sampleUv=uv+bend;
 vec3 refracted=vec3(bg(sampleUv+dispersion).r,bg(sampleUv).g,bg(sampleUv-dispersion).b);
 float edgeDistance=roundedBox(p,vec2(aspect*.5-.008,.492),.055);
 float edge=1.-smoothstep(0.,.012,abs(edgeDistance));
 float fresnel=pow(clamp(length(vec2(hx,hy))*0.7,0.,1.),2.);
 float rim=pow(clamp(1.-centerProfile,0.,1.),2.);
 vec3 cool=vec3(.48,.78,1.),warm=vec3(1.,.63,.82);
 vec3 tint=mix(cool,warm,smoothstep(.1,.9,uv.x));
 float specular=pow(max(0.,dot(normalize(vec3(normal,.8)),normalize(vec3(-.35,.55,.9)))),mix(12.,64.,1.-uRoughness));
 float highlight=pow(1.-uv.y,3.)*.10+pressure*.12+fresnel*.14+specular*.16;
 vec3 opticalColor=refracted+tint*(edge*.16+highlight+rim*.08);
 if(uHasBackground>.5) gl_FragColor=vec4(opticalColor,1.);
 else {float alpha=clamp(edge*.42+highlight*uIntensity,0.,.68);gl_FragColor=vec4(tint*(edge*.48+highlight)*uIntensity,alpha);}
}
`;

function compile(gl,type,source){const shader=gl.createShader(type);if(!shader)return null;gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){console.error("[SamiGlass] Shader compile:",gl.getShaderInfoLog(shader));gl.deleteShader(shader);return null;}return shader;}
function makeProgram(gl){const v=compile(gl,gl.VERTEX_SHADER,VERTEX_SHADER),f=compile(gl,gl.FRAGMENT_SHADER,FRAGMENT_SHADER);if(!v||!f){if(v)gl.deleteShader(v);if(f)gl.deleteShader(f);return null;}const p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error("[SamiGlass] Program link:",gl.getProgramInfoLog(p));gl.deleteProgram(p);return null;}return p;}

// Inline computed styles so SVG foreignObject can rasterize a controlled DOM snapshot.
function cloneStyledNode(source){
 const clone=source.cloneNode(true);
 const copy=(a,b)=>{if(a.nodeType!==1||b.nodeType!==1)return;const computed=getComputedStyle(a);let css="";for(let i=0;i<computed.length;i++){const key=computed[i];css+=key+":"+computed.getPropertyValue(key)+";";}b.setAttribute("style",css);const aa=a.children,bb=b.children;for(let i=0;i<Math.min(aa.length,bb.length);i++)copy(aa[i],bb[i]);};
 copy(source,clone);return clone;
}
async function captureDomElement(element){
 const rect=element.getBoundingClientRect(),width=Math.max(1,Math.ceil(rect.width)),height=Math.max(1,Math.ceil(rect.height));
 const clone=cloneStyledNode(element);clone.setAttribute("xmlns","http://www.w3.org/1999/xhtml");
 const markup=new XMLSerializer().serializeToString(clone);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">${markup}</foreignObject></svg>`;
 const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
 try{const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url;});const canvas=document.createElement("canvas");const scale=Math.min(1,2048/Math.max(width,height));canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas unavailable");ctx.drawImage(image,0,0,canvas.width,canvas.height);return canvas;}finally{URL.revokeObjectURL(url);}
}

export default function SamiGlass({
 children,className="",intensity=1,refraction=22,chromaticAberration=1.6,
 backgroundImage,captureTarget,interactive=true,adaptive=true,optical=true,disableOnCoarsePointer=false,
 thickness=1,elasticity=.8,roughness=.18,as:Tag="div",style,...props
}){
 const rootRef=useRef(null),canvasRef=useRef(null);
 const values=useRef({intensity,refraction,chromaticAberration,thickness,elasticity,roughness});
 values.current={intensity,refraction,chromaticAberration,thickness,elasticity,roughness};
 useEffect(()=>{
  const root=rootRef.current,canvas=canvasRef.current;if(!root||!canvas||!optical){if(root)root.dataset.glassFallback="true";return;}
  if(disableOnCoarsePointer&&window.matchMedia("(pointer: coarse)").matches){root.dataset.glassFallback="true";return;}
  const gl=canvas.getContext("webgl",{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:"low-power",premultipliedAlpha:true});
  if(!gl){root.dataset.glassFallback="true";return;}
  const program=makeProgram(gl);if(!program){root.dataset.glassFallback="true";return;}
  let disposed=false,visible=true,raf=0,lastFrame=0,texture=null,sourceImage=null,captureBusy=false,captureQueued=false;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches,coarse=window.matchMedia("(pointer: coarse)").matches;
  const dpr=Math.min(devicePixelRatio||1,adaptive?(coarse?1:1.35):1.75),fps=adaptive?(coarse?24:45):60,interval=1000/fps;
  const pointer={x:.5,y:.5,tx:.5,ty:.5};const started=performance.now();
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,"aPosition");gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const U={resolution:"uResolution",pointer:"uPointer",textureSize:"uTextureSize",intensity:"uIntensity",refraction:"uRefraction",chromatic:"uChromatic",has:"uHasBackground",background:"uBackground",thickness:"uThickness",elasticity:"uElasticity",time:"uTime",roughness:"uRoughness"};
  const u={};Object.keys(U).forEach(k=>u[k]=gl.getUniformLocation(program,U[k]));
  gl.uniform1i(u.background,0);gl.uniform1f(u.has,0);gl.uniform2f(u.textureSize,1,1);
  const schedule=()=>{if(!disposed&&visible&&!raf)raf=requestAnimationFrame(draw);};
  function draw(now){raf=0;if(disposed||!visible||gl.isContextLost())return;if(now-lastFrame<interval){schedule();return;}lastFrame=now;
   pointer.x+=(pointer.tx-pointer.x)*.16;pointer.y+=(pointer.ty-pointer.y)*.16;
   const v=values.current;gl.useProgram(program);gl.uniform2f(u.pointer,pointer.x,pointer.y);gl.uniform1f(u.time,(now-started)/1000);
   gl.uniform1f(u.intensity,Math.max(0,Math.min(1.5,v.intensity)));gl.uniform1f(u.refraction,Math.max(0,Math.min(64,v.refraction))*dpr);
   gl.uniform1f(u.chromatic,Math.max(0,Math.min(8,v.chromaticAberration))*dpr);gl.uniform1f(u.thickness,Math.max(.1,Math.min(3,v.thickness)));
   gl.uniform1f(u.elasticity,Math.max(0,Math.min(2,v.elasticity)));gl.uniform1f(u.roughness,Math.max(0,Math.min(1,v.roughness)));
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   if(!reduced&&(Math.abs(pointer.tx-pointer.x)>.001||Math.abs(pointer.ty-pointer.y)>.001))schedule();
  }
  function resize(){const r=root.getBoundingClientRect(),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);gl.uniform2f(u.resolution,w,h);schedule();}}
  function upload(source,w,h){if(disposed)return;if(texture)gl.deleteTexture(texture);texture=gl.createTexture();if(!texture){root.dataset.glassFallback="true";return;}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.uniform2f(u.textureSize,w,h);gl.uniform1f(u.has,1);delete root.dataset.glassFallback;schedule();}catch(error){console.warn("[SamiGlass] Texture upload failed:",error);root.dataset.glassFallback="true";}}
  async function refreshCapture(){if(!captureTarget||captureBusy||disposed||!visible)return;const target=document.querySelector(captureTarget);if(!target)return;captureBusy=true;try{const shot=await captureDomElement(target);if(!disposed)upload(shot,shot.width,shot.height);}catch(error){console.warn("[SamiGlass] DOM capture unavailable; using CSS glass fallback. Cross-origin media or unsupported foreignObject content may prevent capture.",error);root.dataset.glassFallback="true";}finally{captureBusy=false;if(captureQueued){captureQueued=false;refreshCapture();}}}
  function queueCapture(){if(captureBusy){captureQueued=true;return;}refreshCapture();}
  function loadImage(){if(!backgroundImage){if(captureTarget)queueCapture();return;}const image=new Image();sourceImage=image;try{const url=new URL(backgroundImage,location.href);if(url.origin!==location.origin)image.crossOrigin="anonymous";}catch{return;}image.onload=()=>{if(disposed||sourceImage!==image)return;const max=gl.getParameter(gl.MAX_TEXTURE_SIZE),scale=Math.min(1,max/Math.max(image.naturalWidth,image.naturalHeight));let source=image,w=image.naturalWidth,h=image.naturalHeight;if(scale<1){const c=document.createElement("canvas");w=Math.floor(w*scale);h=Math.floor(h*scale);c.width=w;c.height=h;c.getContext("2d")?.drawImage(image,0,0,w,h);source=c;}upload(source,w,h);};image.onerror=()=>{root.dataset.glassFallback="true";};image.src=backgroundImage;}
  const onMove=e=>{if(!interactive||reduced)return;const r=root.getBoundingClientRect();pointer.tx=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));pointer.ty=1-Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));schedule();};
  const onLeave=()=>{pointer.tx=.5;pointer.ty=.5;schedule();};
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){lastFrame=0;schedule();if(captureTarget)queueCapture();}else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:.01});
  const ro=new ResizeObserver(()=>{resize();if(captureTarget)queueCapture();});io.observe(root);ro.observe(root);
  const mutation=captureTarget?new MutationObserver(queueCapture):null;if(mutation){const target=document.querySelector(captureTarget);if(target)mutation.observe(target,{subtree:true,childList:true,attributes:true,characterData:true});}
  const onScroll=()=>{if(captureTarget)queueCapture();};window.addEventListener("scroll",onScroll,{passive:true,capture:true});
  root.addEventListener("pointermove",onMove,{passive:true});root.addEventListener("pointerleave",onLeave,{passive:true});
  resize();loadImage();schedule();
  return()=>{disposed=true;if(raf)cancelAnimationFrame(raf);io.disconnect();ro.disconnect();mutation?.disconnect();window.removeEventListener("scroll",onScroll,true);root.removeEventListener("pointermove",onMove);root.removeEventListener("pointerleave",onLeave);if(texture)gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);};
 },[adaptive,backgroundImage,captureTarget,disableOnCoarsePointer,interactive,optical]);
 return <Tag ref={rootRef} className={`sami-glass ${className}`.trim()} style={{...style,...(backgroundImage?{backgroundImage:`url(${JSON.stringify(backgroundImage)})`,backgroundSize:"cover",backgroundPosition:"center"}:{})}} data-has-background={backgroundImage?"true":undefined} {...props}>
  <canvas ref={canvasRef} className="sami-glass__shader" aria-hidden="true"/>
  <span className="sami-glass__sheen" aria-hidden="true"/><span className="sami-glass__content">{children}</span>
 </Tag>;
}
