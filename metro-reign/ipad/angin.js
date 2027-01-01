// Angin: satu hembusan yang berjalan melintasi kota, dipakai bersama oleh pohon, semak, dan rumput, supaya semuanya condong di saat yang sama seperti aslinya.
// gs(p): 0 tenang sampai 1 hembusan kuat. Arahnya tetap (timur laut), hujan membuatnya lebih kencang lewat uAng.
export const ARAH = 'vec2(.87,.49)';
export const GL_ANGIN = `
float gwn(vec2 p){p=mod(p,256.);vec2 i=floor(p),f=p-i;return textureLod(uDr,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}
float gs(vec2 p){vec2 q=p-${ARAH}*uT*(4.6+1.6*uAng);return clamp(gwn(q*.034)*1.05+gwn(vec2(dot(q,${ARAH}),dot(p,vec2(-.49,.87))*.6)*.13+31.)*.55-.42,0.,1.);}
`;
// pohon: batang condong dan berayun pelan, dahan naik turun sendiri-sendiri, ujung daun bergetar. aO = goyang batang, aW = fase dahan, goyang dahan, goyang daun, fase daun
export const GL_POHON = `{vec3 io=instanceMatrix[3].xyz,m0=instanceMatrix[0].xyz,m2=instanceMatrix[2].xyz;float ph=fract(io.x*.137+io.z*.0713);vTw=ph;float g=gs(io.xz+position.xz*.0006),am=(.30+1.15*g)*uAng,ik=1024./(length(m0)*1024.+1e-4);
vec3 dl=vec3(dot(m0.xz,${ARAH}),0.,dot(m2.xz,${ARAH}))/max(length(m0),1e-6),sl=vec3(-dl.z,0.,dl.x);float t=uT,f1=ph*6.283,f2=aW.x*6.283+f1,f3=aW.w*6.283*3.+f2;
float ay=position.y*.017*aO;transformed+=dl*ay*am*(.62+.38*sin(t*1.25+f1)+.14*sin(t*2.9+f1*2.))+sl*ay*am*.30*sin(t*.97+f1*1.7);
float bw=aW.y*aW.y*(.35+.65*aW.y);transformed+=(dl*(.55+.45*sin(t*1.75+f2))+sl*.45*sin(t*2.15+f2*1.9)+vec3(0.,.62*sin(t*2.45+f2*1.3)-.30*g,0.))*bw*am*142.;
float lw=aW.z*am*(.35+.65*g);transformed+=(normal*sin(t*(6.5+4.*aW.w)+f3+position.x*.0031)+vec3(0.,.5*sin(t*(8.3+3.*aW.x)+f3*1.3+position.z*.0037),0.))*lw*27.;}`;
