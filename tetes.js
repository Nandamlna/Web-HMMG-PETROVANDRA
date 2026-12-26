/* Tetes minyak 3D (WebGL) yang diiris menjadi sistem petroleum, dari atas: batuan penudung, reservoir berisi gas, minyak, air, lalu batuan induk.
   Urutannya urutan alam; tiap irisan membuka satu halaman. Lampu dan teksturnya memakai teknik inti bor di portofolio. */
{
const root = document.documentElement, rig = document.getElementById('rig'), cv = document.getElementById('core');
const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const batal = () => { rig.classList.add('flat'); const i = new Image(320, 394); i.src = document.querySelector('[data-logo]').src; i.alt = ''; rig.append(i); };
// setengah tinggi dan titik tengah tiap irisan pada tetes utuh, dari ujung atas ke dasar; lalu jari-jari kira-kira untuk label
const H = [.56, .31, .26, .22, .22], C = [1.56, .69, .12, -.36, -.80], RR = [.34, .74, .96, .97, .66];
const TA = -.17, TB = .30, FL = 3, D = 7.3;
const F = `precision highp float;uniform vec2 R;uniform float Y,L,X;uniform vec3 A;uniform vec4 S[5];uniform float C[5];
const float ra=${TA},rb=${TB.toFixed(2)};
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.29+n3(p*4.3+3.)*.16;}
vec3 toObj(vec3 p){float c=cos(ra),s=sin(ra);p.xy=vec2(p.x*c+p.y*s,-p.x*s+p.y*c);c=cos(rb);s=sin(rb);p.yz=vec2(p.y*c+p.z*s,-p.y*s+p.z*c);return p;}
vec3 toWorld(vec3 p){float c=cos(rb),s=sin(rb);p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);c=cos(ra);s=sin(ra);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);return p;}
/* tetes = kerucut bundar dengan ujung sedikit melengkung, seperti pada logo */
float tetes(vec3 p){float b=max(p.y-.35,0.);p.x-=.15*b*b;vec2 q=vec2(length(p.xz),p.y);float k=.4667,a=.8844,e=dot(q,vec2(-k,a));
 if(e<0.)return length(q)-1.;if(e>a*2.1)return length(q-vec2(0,2.1))-.02;return dot(q,vec2(a,k))-1.;}
float iris(vec3 q,float h,float c){vec2 d=vec2(tetes(q+vec3(0,c,0)),abs(q.y)-h)+.03;return min(max(d.x,d.y),0.)+length(max(d,0.))-.03;}
vec2 map(vec3 p){vec2 m=vec2(9.,0.);for(int i=0;i<5;i++){vec4 g=S[i];if(abs(p.y-g.x)-g.y>=m.x)continue;float v=iris(p-vec3(g.z,g.x,g.w),g.y,C[i]);if(v<m.x)m=vec2(v,float(i));}return m;}
vec3 env(vec3 r){r=normalize(r);float a=atan(r.x,r.z);vec3 c=mix(mix(vec3(.012,.05,.09),vec3(.06,.15,.25),r.y*.5+.5),mix(vec3(.55,.6,.6),vec3(.97,.99,.99),r.y*.5+.5),L);
 float k=smoothstep(.34,.26,abs(a+1.05))*smoothstep(-.75,-.6,r.y)*smoothstep(.85,.7,r.y);c+=k*mix(vec3(1.7,1.75,1.75),vec3(.9),L);
 k=smoothstep(.12,.07,abs(a-1.5))*smoothstep(.8,.6,abs(r.y));c+=k*mix(vec3(1.5,1.3,1.),vec3(.5),L);
 c+=smoothstep(.86,.95,r.y)*1.1*(1.-L*.5);c-=L*.5*smoothstep(.22,.1,abs(a-.55));return max(c,0.);}
/* rgb = warna, a = kilap (pori berisi cairan lebih mengilap daripada butirnya) */
vec4 rock(float id,vec3 q){float c=cos(Y),s=sin(Y);q.xz=vec2(q.x*c+q.z*s,-q.x*s+q.z*c);float w=fb(q*vec3(1.6,2.,1.6)),g=n3(q*62.),t,a=0.;vec3 k;
 if(id<.5){t=n3(vec3(q.x*1.5,q.y*30.+w*5.,q.z*1.5))*.6+n3(vec3(q.x*2.,q.y*70.+w*9.,q.z*2.))*.4;k=mix(vec3(.17,.33,.50),vec3(.36,.55,.73),smoothstep(.25,.75,t));k*=.88+.2*g;a=.12;}
 else if(id<3.5){vec3 u=q*8.6+w*.8,b=floor(u),f=fract(u);float d1=9.,d2=9.,r1=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 o=vec3(float(x),float(y),float(z)),r=o+vec3(h1(b+o),h1(b+o+17.),h1(b+o+41.))*.72-f;float d=length(r)*(1.+.25*h1(b+o+5.));if(d<d1){d2=d1;d1=d;r1=h1(b+o+23.);}else if(d<d2)d2=d;}
  float e=smoothstep(.07,.13,d2-d1)*smoothstep(.80,.70,d1);
  vec3 isi=id<1.5?vec3(.80,.90,.98):id<2.5?vec3(.05,.07,.10):A*.98;
  vec3 butir=mix(vec3(.40,.54,.68),vec3(.68,.78,.86),r1)*(.80+.34*n3(q*20.+r1*9.))*(1.-.30*smoothstep(.35,.75,d1));
  k=mix(isi,butir,e);a=(1.-e)*(id<1.5?.25:1.);}
 else{t=q.y*38.+w*8.;k=mix(vec3(.05,.12,.20),vec3(.15,.29,.44),smoothstep(-.4,1.,sin(t)*.6+n3(vec3(q.x,q.y*30.,q.z))));k=mix(k,A*1.05,smoothstep(.60,.72,fb(q*vec3(3.,17.,3.)+2.))*.85);k*=.88+.2*g;a=.15;}
 return vec4(k*k*1.25,a);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y*2.;uv.x-=X;vec3 ro=vec3(0,0,${D.toFixed(2)}),rd=normalize(vec3(uv,-${FL}.));
 ro=toObj(ro);rd=toObj(rd);float px=2./R.y/${FL}.*${D.toFixed(2)},t=4.2,near=9.,nt=0.;vec2 m;float hit=0.;
 for(int i=0;i<90;i++){m=map(ro+rd*t);if(m.x<near){near=m.x;nt=t;}if(m.x<.0012){hit=1.;break;}t+=m.x*.86;if(t>10.)break;}
 float al=hit;if(hit<.5){al=1.-smoothstep(0.,px*1.3,near);if(al<=0.){gl_FragColor=vec4(0);return;}t=nt;}
 vec3 p=ro+rd*t;m=map(p);vec2 e=vec2(.0015,0);
 vec4 g=S[0];float ce=C[0];if(m.y>.5){g=S[1];ce=C[1];}if(m.y>1.5){g=S[2];ce=C[2];}if(m.y>2.5){g=S[3];ce=C[3];}if(m.y>3.5){g=S[4];ce=C[4];}
 vec3 q=p-vec3(g.z,g.x,g.w);
 #define NR(v) normalize(vec3(iris(v+e.xyy,g.y,ce)-iris(v-e.xyy,g.y,ce),iris(v+e.yxy,g.y,ce)-iris(v-e.yxy,g.y,ce),iris(v+e.yyx,g.y,ce)-iris(v-e.yyx,g.y,ce)))
 vec3 n=NR(q),wn=toWorld(n),wd=toWorld(rd);float fr=.04+.96*pow(1.-max(dot(-rd,n),0.),5.);vec3 rf=env(reflect(wd,wn)),c;
 vec3 l1=normalize(vec3(-.75,.35,.62)),l2=normalize(vec3(.9,.25,.1));float df=max(dot(wn,l1),0.)*1.45+max(dot(wn,l2),0.)*.42+max(wn.y,0.)*.30+.07+.30*L;df*=1.-.28*L;
 float ao=mix(.55,1.,smoothstep(0.,.13,g.y-abs(q.y)+(abs(n.y)>.75?.2:0.)));vec4 k=rock(m.y,q);c=k.rgb*df*ao*1.55+rf*(1.-.65*L)*(fr*(.5+k.a)+.03+.07*k.a);
 c=c/(1.+c*.32);c=pow(max(c,0.),vec3(1./2.1));gl_FragColor=vec4(c*al,al);}`;
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
const P = gl && gl.createProgram();
if (gl) { gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); }
if (!gl || !gl.getProgramParameter(P, gl.LINK_STATUS)) batal();
else {
  gl.useProgram(P); gl.enable(gl.SCISSOR_TEST);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pa = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(pa); gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries([...'RYLASCX'].map(k => [k, gl.getUniformLocation(P, k)])), hex = v => [1, 3, 5].map(i => parseInt(v.trim().slice(i, i + 2), 16) / 255);
  gl.uniform1fv(U.C, new Float32Array(C));
  const tujuan = [...document.querySelectorAll('#nav a')].slice(1);
  let yaw = .6, spin = 0, gap = calm ? .07 : .5, out = [0, 0, 0, 0, 0], over = -1, last = 0, res = 1, slow = 0, W = 0, Hh = 0, sx = 0, box = [];
  const tags = tujuan.map((a, i) => { const b = document.createElement('a'); b.className = 'tag'; b.href = a.getAttribute('href'); b.textContent = a.textContent; b.onmouseenter = b.onfocus = () => over = i; b.onmouseleave = b.onblur = () => over = -1; rig.append(b); return b; });
  // ponsel dan tablet dibatasi 1,5 piksel per titik: lebih ringan dan hemat baterai
  const sentuh = matchMedia('(pointer:coarse)').matches, size = () => { W = rig.clientWidth; Hh = rig.clientHeight; if (!W) return; sx = Math.min(.26, Math.max(0, W / Hh - .43)); const d = Math.min(devicePixelRatio || 1, sentuh ? 1.5 : 2) * res; cv.width = W * d; cv.height = Hh * d; gl.viewport(0, 0, cv.width, cv.height); };
  const proj = (x, y, z) => { const y1 = y * Math.cos(TB) - z * Math.sin(TB), z1 = y * Math.sin(TB) + z * Math.cos(TB); return [W / 2 + sx * Hh / 2 + (x * Math.cos(TA) - y1 * Math.sin(TA)) * FL / (D - z1) * Hh / 2, Hh / 2 - (x * Math.sin(TA) + y1 * Math.cos(TA)) * FL / (D - z1) * Hh / 2]; };
  const draw = () => {
    if (!W) return;
    const s = getComputedStyle(root), g = []; let y = H.reduce((a, b) => a + b) + gap * 2; box = [];
    const px = [], py = [];
    H.forEach((h, i) => {
      const cy = y - h; y -= h * 2 + gap; const ox = out[i] * .3, oz = out[i] * .3, b = Math.max(C[i] - .35, 0), x = ox + .15 * b * b;
      g.push(cy, h, ox, oz); const c = proj(x, cy, oz), e = proj(x - RR[i], cy, oz); box.push([c[1], h * FL / D * Hh / 2]);
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) { const q = proj(x + a * (RR[i] + .2), cy + b * (h + .1), oz + d * RR[i]); px.push(q[0]); py.push(q[1]); }
      tags[i].style.transform = `translate(${Math.max(4, e[0] - tags[i].offsetWidth - 12)}px,${e[1] - 22}px)`; tags[i].classList.toggle('on', i === over);
    });
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.Y, yaw); gl.uniform1f(U.X, sx); gl.uniform1f(U.L, root.dataset.look === 'light' ? 1 : 0);
    gl.uniform3fv(U.A, hex(s.getPropertyValue('--laut'))); gl.uniform4fv(U.S, new Float32Array(g));
    // hanya kotak di sekitar tetes yang dihitung; sisanya memang kosong
    const d = cv.width / W, x0 = Math.max(0, Math.floor(Math.min(...px) * d)), y1 = Math.min(cv.height, Math.ceil(Math.max(...py) * d));
    gl.scissor(x0, cv.height - y1, Math.max(0, Math.ceil(Math.max(...px) * d) - x0), Math.max(0, y1 - Math.max(0, Math.floor(Math.min(...py) * d))));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  // irisan makin renggang ketika beranda digulir
  const renggang = () => .07 + .2 * Math.min(1, Math.max(0, scrollY / (innerHeight * 1.6)));
  // selama digulir di ponsel, tetes digambar lebih jarang supaya gulirannya tetap lancar
  let gulir = -1e3; if (sentuh) addEventListener('scroll', () => gulir = performance.now(), { passive: true });
  const tick = now => {
    requestAnimationFrame(tick); const dt = now - last; if (document.hidden || dt < (now - gulir < 150 ? 48 : sentuh ? 32 : 24)) return; last = now;
    const r = rig.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
    slow = dt > 60 ? slow + 1 : 0; if (slow > 20 && res > .4) { res *= .7; slow = 0; size(); }
    const k = Math.min(dt, 60) / 1000; spin *= .94; yaw += k * .16 + spin; gap += (renggang() - gap) * .07; out = out.map((v, i) => v + ((i === over ? 1 : 0) - v) * .12); draw();
  };
  let x0 = null, moved = 0; const at = e => { const y = e.clientY - rig.getBoundingClientRect().top; return box.findIndex(b => Math.abs(y - b[0]) < b[1]); };
  cv.addEventListener('pointerdown', e => { x0 = e.clientX; moved = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { const o = at(e); if (o !== over) { over = o; if (calm) { out = out.map((_, i) => i === over ? 1 : 0); draw(); } } if (x0 === null) return; const d = e.clientX - x0; x0 = e.clientX; moved += Math.abs(d); if (calm) { yaw += d * .01; draw(); } spin = d * .006; });
  cv.addEventListener('pointerup', e => { x0 = null; if (moved < 5) { const i = at(e); if (i > -1) location.hash = tujuan[i].hash; } });
  cv.addEventListener('pointercancel', () => x0 = null); cv.addEventListener('pointerleave', () => { over = -1; });
  new ResizeObserver(() => { size(); draw(); }).observe(rig);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-look'] });
  size(); draw(); if (!calm) requestAnimationFrame(tick);
}
}
