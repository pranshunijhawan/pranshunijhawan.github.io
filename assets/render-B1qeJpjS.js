import{t as e}from"./index-ecxFkaaA.js";var t=9e5,n=32e4,r=class{pixels=t;intervals=new Float32Array(36);count=0;cadence=1e3/60;stable=0;sample(e,r){if(e<3||e>=100||(this.intervals[this.count++]=e,this.count<this.intervals.length))return;this.count=0;let i=this.intervals.sort();this.cadence=Math.min(this.cadence,i[6]),i[27]>Math.min(18.5,this.cadence*1.4)?(this.stable=0,this.pixels=Math.max(n,Math.round(Math.min(this.pixels,r)*.8))):i[32]<=this.cadence*1.1?++this.stable>=2&&(this.stable=0,this.pixels=Math.min(t,Math.round(this.pixels*1.2))):this.stable=0}};function i(t,n,r,i,a){let o=e(t,n),s=a===`shield`,c=a===`sky`?t:Math.min(t,Math.ceil(o*(s?1.2:3))),l=a===`sky`?n:Math.min(n,Math.ceil(o*(s?1.4:3))),u=Math.min(r,Math.sqrt((s?Math.max(i,61e4):i)/(c*l)));return{width:c,height:l,bufferW:Math.max(1,Math.round(c*u)),bufferH:Math.max(1,Math.round(l*u)),span:Math.min(t,n)*u,logoWidth:o/Math.min(t,n)}}var a=[[0,.69,47,-7,18,1.65,-7,16],[1.8,.83,36,0,7,2.5,14,18],[3.2,1.09,21,9,-7,6.5,32,26],[4.1,1.18,10,18,-13,11,43,37],[5.1,.84,1,17,-6,6,55,48],[5.7,.81,.6,36,3,4,63,48],[6.3,1.33,9,53,11,16,80,40],[6.8,2.46,16,51,9,32,98,28],[7.2,3.85,18.9,46,4,45,115,21],[7.6,4.76,17.8,38,-5,57,138,17],[8.1,5.1,17.67,23,-10,64,171,16]],o=(e,t)=>e*t>0?2*e*t/(e+t):0;function s(e,t){let n=1;for(;n<a.length-1&&e>a[n][0];)n++;let r=a[Math.max(0,n-2)],i=a[n-1],s=a[n],c=a[Math.min(a.length-1,n+1)],l=s[0]-i[0],u=Math.min(1,(e-i[0])/l);for(let e=1;e<i.length;e++){let n=(s[e]-i[e])/l,a=r===i?n:o((i[e]-r[e])/(i[0]-r[0]),n),d=s===c?0:o(n,(c[e]-s[e])/(c[0]-s[0])),f=i[e]+(s[e]-i[e])*u*u*(3-2*u)+l*u*(1-u)*(a*(1-u)-d*u);t[e-1]=e===1||e===7?f:f*Math.PI/180}}function c(){let e=new Float32Array(262144),t=2.75*Math.PI/511;for(let n=0;n<512;n++){let r=Math.sqrt(27)*(1+Math.sinh(11.38218*n/511-4.38218)/40),i=0,a=1/Math.max(.001,r);for(let r=1;r<512&&(a+=.5*t*i*(3*i-1),i+=t*a,!(i<=0));r++){if(i>=.5){for(let t=r;t<512;t++)e[t*512+n]=.5;break}e[r*512+n]=i,a+=.5*t*i*(3*i-1)}}return e}function l(){let e=new Uint32Array(65536),t=5486;for(let n=0;n<e.length;n++)t^=t<<13,t^=t>>>17,t^=t<<5,e[n]=t;return new Uint8Array(e.buffer)}var u=`#version 300 es
precision highp float;
precision highp sampler2D;

uniform vec2 resolution;
uniform float time, logoWidth, span;
uniform vec4 camera;
uniform vec3 observer;
uniform sampler2D lens, grains;
out vec4 pixel;

const float PI = 3.14159265, TAU = 6.28318531, CRITICAL = 5.19615242;
const vec3 ice = vec3(.31,.59,.99), pearl = vec3(.87,.94,1.);

float sq(float x) { return x*x; }
float sat(float x) { return clamp(x,0.,1.); }
float bell(float x) { return exp(-x*x); }
mat2 rot(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
float ramp(float a, float b) { return smoothstep(a,b,time); }
vec4 noiseAt(vec2 p, float lod) { return textureLod(grains,p,lod)-.5; }

vec3 sky(vec2 dir, float impact, float start) {
  float b = max(impact / CRITICAL, 1.0001);
  float bend = -log(1.-1./b) * (.77+.16/b);
  float phi = PI+bend-start;
  vec3 ray = vec3(dir*sin(phi),-cos(phi));
  ray.yz = rot(observer.x)*ray.yz;
  ray.xz = rot(observer.y)*ray.xz;
  vec2 p = vec2(atan(ray.z,ray.x)/TAU, asin(clamp(ray.y,-1.,1.))/PI);
  vec4 n = noiseAt(p*vec2(2,1),3.)*8.;
  vec4 dust = noiseAt(p*vec2(3,2)+.026*n.xy,1.)*2.;
  float band = bell(12.*(p.y-.13*sin(TAU*p.x)+.027*n.r+.014*dust.g));
  vec2 cell = p*vec2(326.,163.);
  vec4 star = textureLod(grains,(floor(cell)+.5)/256.,0.);
  vec2 distance = fract(cell)-.5-.52*(star.xy-.5);
  float size = clamp(length(fwidth(cell))*.28,.036,.115);
  float stars = exp(-dot(distance,distance)/sq(size))*pow(star.z,9.)*(.32+star.w);
  float clouds = .008*exp(2.7*n.a+1.8*dust.g+.8*dust.b);
  return (ice*clouds+pearl*stars)*(.35+band)*smoothstep(1.,1.6,b);
}

float gas(vec2 uv, float lod) {
  vec4 a = noiseAt(uv*vec2(1.,.12),3.)*8.;
  float stream = uv.y+.021*a.x+.009*a.w;
  vec4 b = noiseAt(vec2(uv.x,stream*.57)+.006*a.zx,1.7)*3.25;
  vec4 c = noiseAt(vec2(uv.x,stream*1.26)+.004*b.zy,lod);
  vec4 d = noiseAt(vec2(uv.x*3.,stream*4.7)+.003*c.yz,lod+1.);
  float threads = noiseAt(vec2(stream*.53,.25),lod).x;
  vec4 fine = noiseAt(vec2(uv.x*8.,stream*9.1)+.01*d.xz,lod+1.6);
  return exp(clamp(dot(a,vec4(.96,.51,.43,.69))+dot(b,vec4(.91,.62,.7,.48))
                   +1.42*c.r+.89*c.a+1.91*d.g+1.32*threads+2.2*fine.r,-4.,3.));
}

vec4 disk(vec2 dir, float impact, float x, float start, float psi, float slope, float spin) {
  float u = textureLod(lens,vec2(x,((start+psi)*(511./(2.75*PI))+.5)/512.),0.).r;
  float r = 1./max(.025,u);
  float footprint = fwidth(u)*r;
  if (r < 3.25 || r > 33.) return vec4(0.);
  float omega = inversesqrt(max(195.,r*r*r));
  float shift = sqrt((1.-3.*u)/(1.-2./observer.z))/(1.+impact*dir.x*cos(observer.x)*omega);
  float azimuth = atan(dir.y*sin(psi)*sin(observer.x)-cos(psi)*cos(observer.x),dir.x*sin(psi));
  float phase = (azimuth+observer.y-omega*(spin+r*cos(psi)-5.*psi))/TAU;
  float density = gas(vec2(phase,log(r)),clamp(log2(max(.001,footprint)*214.),0.,5.));
  float gate = smoothstep(3.25,6.15,r)*(1.-smoothstep(16.,33.,r));
  float depth = gate*3.85*sqrt(density)*sqrt(8.*u)/(max(impact,.01)*slope*shift);
  float opacity = 1.-exp(-depth);
  float flux = pow(7.*u,2.75)*(.29+3.7*max(0.,1.-sqrt(5.5*u)));
  float heat = sqrt(sqrt(flux))*shift;
  vec3 tint = mix(vec3(.046,.155,.43),vec3(.63,.81,1.),smoothstep(.41,.92,heat));
  tint = mix(tint,vec3(1.,.9,.81),smoothstep(.77,1.13,heat));
  tint = mix(tint,pearl,.65*smoothstep(.72,5.,density));
  return vec4(tint*flux*shift*shift*shift*(.19+1.8*density)*opacity,opacity);
}

vec4 orbit(vec2 p, float edge) {
  float focal = camera.x;
  vec2 q = rot(-camera.z-camera.w)*p/(2.*focal);
  vec3 ray = vec3(2.*q,1.-dot(q,q))/(1.+dot(q,q));
  ray.xz = rot(-camera.y)*ray.xz;
  ray.xy = rot(camera.z)*ray.xy;
  vec2 dir = normalize(ray.xy+1e-7);
  float angle = atan(length(ray.xy),ray.z);
  float radius = observer.z, red = sqrt(1.-2./radius);
  float shadow = asin(CRITICAL*red/radius);
  angle = mix(angle, .3086626+edge/focal,ramp(7.1,7.9));
  float alpha = 2.*atan(tan(clamp(angle,.0001,2.94)*.5)*tan(shadow*.5)/.155568);
  float impact = radius*sin(alpha)/red;
  float x = ((asinh((impact/CRITICAL-1.)*40.)+4.38218)*(511./11.38218)+.5)/512.;
  float start = acos(clamp((cos(alpha)-2./radius)/sq(red),-1.,1.));
  vec2 axis = vec2(-cos(observer.x)*dir.y,sin(observer.x));
  float psi = atan(axis.y,axis.x);
  float spin = 4.5*time+6.*sq(max(0.,time-5.));
  vec4 nearSide = disk(dir,impact,x,start,psi,length(axis),spin);
  vec4 farSide = disk(dir,impact,x,start,psi+PI,length(axis),spin);
  vec3 space = sky(dir,impact,start);
  float rim = (impact/CRITICAL-1.)*focal;
  vec3 light = farSide.rgb + space*(1.-farSide.a);
  light += ice*(.27*bell((rim-.006)*160.)+.023*bell((rim-.02)*24.))*(1.-.72*dir.x);
  light = nearSide.rgb+(1.-nearSide.a)*light;
  vec2 highlight = ray.xy+vec2(.31,0.);
  light += pearl*.12*exp(-dot(highlight,highlight)*sq(focal*8.));
  float transmission = smoothstep(1.,1.12,impact/CRITICAL)*(1.-nearSide.a)*(1.-farSide.a);
  return vec4(light,1.-sq(transmission));
}

// Distances are in the same 687.7-wide coordinate system as BrandLogo.
float monogram(vec2 p) {
  vec2 q = (p*vec2(1.,-1.)*573.08333+vec2(353.27,389.3))/.68-vec2(244,371);
  float outer = (length(vec2(max(q.x-161.,0.)/96.,(q.y-90.)/90.))-1.)*90.;
  float inner = (length(vec2(max(q.x-155.,0.)/42.,(q.y-90.)/30.))-1.)*30.;
  float bowl = max(max(-q.x,outer),-inner);
  float stem = max(abs(q.x-30.)-30.,abs(q.y-186.5)-66.5);
  float letterP = min(bowl,stem);
  q.x -= 290.;
  float rect = max(abs(q.x-125.)-125.,abs(q.y-126.5)-126.5);
  float slant = .8*(q.x-60.)-.6*q.y;
  float letterN = max(rect,max(min(190.-q.x,slant),min(q.x-60.,-slant-47.94)));
  return (min(letterP,letterN)-2.)*(.68/573.08333);
}

float shield(vec2 p, bool inner) {
  vec2 q = vec2(abs(p.x),-p.y)*573.08333-vec2(0,3.);
  float w = inner?245.:280., top = inner?295.:330., r = inner?24.:37.5;
  if (q.y<20.) {
    vec2 d = vec2(q.x-w,-q.y-top)+r;
    return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
  }
  float u = sat((q.y-20.)/(inner?266.26:298.));
  vec3 c = inner?vec3(375.,-124.38,15.64):vec3(360.,-62.,0.);
  for (int i=0;i<2;i++) {
    float y = 20.+u*(c.x+u*(c.y+u*c.z));
    u = sat(u-(y-q.y)/(c.x+u*(2.*c.y+3.*u*c.z)));
  }
  float x = w-u*u*(inner?328.5-94.75*u:254.);
  float slope = u*(inner?657.-284.25*u:508.)/(c.x+u*(2.*c.y+3.*u*c.z));
  float side = (q.x-x)*inversesqrt(1.+slope*slope);
  float tip = inner?288.875:324., end = inner?11.25:26.;
  float base = q.y-tip+(inner?2.615:6.)*sq(min(1.,q.x/end))+.46*max(0.,q.x-end);
  return mix(side,base,smoothstep(tip-12.,tip-6.,q.y));
}

vec4 rail(vec2 p, bool inner, float aa) {
  float form = ramp(9.02,10.99);
  float angle = atan(p.y,p.x+.00001)/TAU-time*(inner?.126:.082);
  float width = mix(inner?.026:.041,inner?.004:.007,form);
  float d = mix(length(p)-(inner?.40:.49),(shield(p,inner)+(inner?0.:4.))/573.08333,form);
  float f = noiseAt(vec2(angle,d*6.),1.).r;
  float stream = bell(d/width)*exp(f*4.);
  vec3 brand = mix(vec3(.041,.27,.54),vec3(.004,.23,.29),sat(.98-p.y*1.85));
  brand = mix(brand,vec3(.015,.045,.2),sat(-p.y*1.85));
  float line = 1.-smoothstep(width-aa,width+aa,abs(d));
  if (inner) line *= smoothstep(-.28,-.02,p.y);
  float feather = mix(2.*width,aa,form);
  float opacity = 1.-smoothstep(width-feather,width+feather,d);
  return vec4(mix(ice*.18*stream,brand*line,form*form),opacity);
}

vec4 finish(vec2 p, float d, float aa) {
  float h = max(0.,-d);
  float angle = atan(p.y-.131,p.x+.143)/TAU-time*.093;
  float grain = noiseAt(vec2(angle,h*22.),2.).r;
  float heat = (1.-ramp(8.15,9.72))*exp(grain*4.);
  float pass = time-10.46-1.5*p.x+.54*p.y;
  float sheen = bell((.67*p.x+.73*p.y-.22*(time-9.66))*24.);
  vec3 bevel = ice*.013+pearl*(.36*sheen+1.2*bell(h*790.)+.26*bell((h-.006)*630.));
  bevel += heat*(ice*.12+pearl*(bell(h*164.)+.37*bell((h-.014)*117.)));
  bevel += pearl*(.53*bell((pass+.23)*9.)+.12*bell((pass+.44)*21.));
  vec3 face = mix(bevel,vec3(5.),smoothstep(-.24,.29,pass));
  float glow = (.025+.14*bell((pass+.08)*5.))*(1.-ramp(10.62,11.18));
  vec3 color = face*(1.-smoothstep(-aa,aa,d))+pearl*glow*bell(d*125.);
  if (time<=8.65) return vec4(color,1.);
  if (length(p)>=.85) return vec4(0.);
  vec4 outer = rail(p,false,aa);
  color += (rail(p,true,aa).rgb+outer.rgb)*ramp(8.65,9.45);
  return vec4(color,outer.a);
}

void main() {
  vec2 p = (gl_FragCoord.xy-.5*resolution)/span;
  float scale = 34., d = 0.;
  vec2 uv = vec2(0.);
  if (time>7.1) {
    float tilt = 1.02*ramp(7.94,9.06)*(1.-ramp(9.06,10.92));
    float pull = ramp(7.94,11.12);
    scale = exp(mix(log(34.),log(logoWidth),pull+.38*pull*(1.-pull)));
    vec2 v = rot(.52*(1.-ramp(8.35,10.96))+.41)*p;
    vec2 delta = rot(-.41)*(v*vec2(cos(tilt),1.))/max(.12,cos(tilt)-v.y*sin(tilt)*.25);
    float a = 1.13*(1.-ramp(7.16,9.04));
    vec2 center = vec2(-.143,.131)+vec2(.0475,.0332)*vec2(cos(a),sin(a));
    uv = center*(1.-ramp(8.47,10.88))+delta/scale;
    d = monogram(uv);
  }
  vec4 light = vec4(0.);
  if (time<8.41) light = orbit(p,-d*scale);
  if (time>7.5) light = mix(light,finish(uv,d,.63/(span*scale)),ramp(7.5,8.41));
  vec3 x = max(light.rgb,0.)*.81*(1.-.77*smoothstep(.085,1.42,dot(p,p)));
  vec3 film = x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
  vec3 rgb = pow(clamp(film,0.,1.),vec3(.4545));
  // Premultiplied highlights stay bright while the theme shows through thin gas.
  float peak = max(rgb.r,max(rgb.g,rgb.b));
  float opacity = max(light.a,peak+.5*peak*(1.-peak));
  // Uncover the hero SVG only after the moving outlines align with it.
  float delay = .24*sat(.5+uv.x-.32*uv.y);
  float cover = 1.-ramp(11.12+delay,11.64+delay);
  pixel = vec4(rgb,opacity)*cover;
}
`,d=`#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.);
}`,f=11.12,p=11.88,m=620;function h(e){let t=e.createProgram();if(!t)return null;for(let[n,r]of[[e.VERTEX_SHADER,d],[e.FRAGMENT_SHADER,u]]){let i=e.createShader(n);if(!i)return e.deleteProgram(t),null;e.shaderSource(i,r),e.compileShader(i),e.attachShader(t,i),e.deleteShader(i)}return e.linkProgram(t),e.getProgramParameter(t,e.LINK_STATUS)?t:(e.deleteProgram(t),null)}function g(e,t){let n=e.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,depth:!1,stencil:!1,antialias:!1,powerPreference:`low-power`,failIfMajorPerformanceCaveat:!0});if(!n)return null;let a=h(n);if(!a)return null;n.useProgram(a);let o=e=>n.getUniformLocation(a,e),u=o(`time`),d=o(`camera`),g=o(`observer`),_=o(`resolution`),v=o(`logoWidth`),y=o(`span`),b=new Float32Array(7),x=n.createTexture();n.bindTexture(n.TEXTURE_2D,x),n.texImage2D(n.TEXTURE_2D,0,n.R16F,512,512,0,n.RED,n.FLOAT,c()),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.uniform1i(o(`lens`),0);let S=n.createTexture();n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,S),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,256,256,0,n.RGBA,n.UNSIGNED_BYTE,l()),n.generateMipmap(n.TEXTURE_2D),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR_MIPMAP_LINEAR),n.uniform1i(o(`grains`),1);let C=new r,w=`sky`,T=0,E=()=>{T=0},D=t=>{w=t,T=C.pixels;let r=i(Math.max(1,window.innerWidth),Math.max(1,window.innerHeight),window.devicePixelRatio,T,w);e.style.width=`${r.width}px`,e.style.height=`${r.height}px`,e.width!==r.bufferW&&(e.width=r.bufferW),e.height!==r.bufferH&&(e.height=r.bufferH),n.viewport(0,0,e.width,e.height),n.uniform2f(_,e.width,e.height),n.uniform1f(y,r.span),n.uniform1f(v,r.logoWidth)};window.addEventListener(`resize`,E),e.addEventListener(`webglcontextlost`,t);let O=0,k=-1,A=0,j=0,M=!1,N=r=>{k<0&&(k=r);let i=(r-k)/1e3,a=r-A;A=r;let o=i<10.48?`sky`:i<10.96?`pullback`:`shield`;i>.15&&o===`sky`&&C.sample(a,e.width*e.height),(T!==C.pixels||o!==w)&&D(o),s(i,b),n.uniform4fv(d,b,0,4),n.uniform3fv(g,b,4,3),n.uniform1f(u,i),n.drawArrays(n.TRIANGLES,0,3),!M&&i>=f&&(e.style.backgroundColor=`transparent`,M=!0),i<p?O=requestAnimationFrame(N):j=window.setTimeout(t,m)};return O=requestAnimationFrame(N),()=>{cancelAnimationFrame(O),clearTimeout(j),e.style.backgroundColor=``,window.removeEventListener(`resize`,E),e.removeEventListener(`webglcontextlost`,t),n.deleteTexture(S),n.deleteTexture(x),n.useProgram(null),n.deleteProgram(a)}}export{g as playIntro};