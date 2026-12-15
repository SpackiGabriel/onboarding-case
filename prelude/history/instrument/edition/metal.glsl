varying vec3 nrm;
varying vec3 pos;
varying vec2 tex;
uniform vec3 ink;
uniform float metal;
uniform float rough;
uniform int kind;
uniform sampler2D leaf;
uniform float offsetY;
float strip(float x,float width){return 1.-smoothstep(0.,width,abs(x));}
void main(){
 vec3 n=normalize(nrm);
 if(!gl_FrontFacing)n=-n;
 vec3 v=normalize(-pos);
 vec3 r=reflect(-v,n);
 float t=r.y+r.x*.24;
 float dark=.05+.04*clamp(t+.5,0.,1.);
 vec3 env=vec3(dark)*(1.+.55*max(r.x,0.));
 float blur=rough*.45;
 env+=vec3(2.7,2.1,1.46)*strip(t-.58,.18+blur);
 env+=vec3(.4,.31,.21)*strip(t-.96,.36);
 env+=vec3(1.76,1.43,1.05)*strip(r.x+.75,.13+blur)*(1.-smoothstep(.2,.95,abs(r.y)));
 env+=vec3(.96,.98,1.1)*strip(t+.38,.09+blur);
 env+=vec3(.78,.83,1.1)*strip(r.x-.57,.28)*smoothstep(.05,.9,r.y);
 float grazing=pow(1.-abs(dot(n,v)),4.);
 float key=max(0.,dot(n,normalize(vec3(-.55,.72,.39))));
 float edge=max(0.,dot(n,normalize(vec3(.66,.58,-.4))));
 vec3 base=ink;
 if(kind==1){
  base=texture2D(leaf,vec2(tex.x,tex.y+offsetY)).rgb;
  base*=.68+.23*smoothstep(-1.,.5,n.y);
 }
 if(kind==2){
  base*=.79+.16*sin(pos.y*95.+2.*sin(pos.x*6.))+.055*sin(233.*pos.y+pos.x*4.);
 }
 vec3 lit=base*(.135+key*1.26*vec3(1.,.87,.71)+edge*.48*vec3(.71,.79,1.));
 vec3 outColor=mix(lit,env*base,metal)+env*(.18*grazing+.024)*(1.-rough);
 if(kind==3)outColor=vec3(2.,.21,.012);
 gl_FragColor=vec4(outColor,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
