precision highp float;
uniform sampler2D uGround;
uniform sampler2D uNoise;
uniform sampler2D uLeaves;
uniform sampler2D uDepth;
uniform mat4 uLight;
uniform vec3 uSun;
uniform vec3 uMist;
uniform float uSeason;
uniform float uFocus;
uniform float uTime;
uniform float uTexel;
uniform float uBias;
uniform float uDusk;
uniform bool uDawn;
uniform sampler2D uReflection;
uniform bool uMirrorPass;
uniform vec2 uViewport;
uniform float uLakeLevel;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vTint;
varying vec3 vSurface;

float noiseAt(vec2 p) { return texture2D(uNoise,p).r; }
float hash(vec2 p) { return fract(52.982*fract(.06711*p.x+.00584*p.y)); }
float shadowAt(vec3 normal, float amount) {
  if (amount <= .0) return 0.;
  vec4 q = uLight * vec4(vWorld+normal*.095,1.);
  vec3 p = q.xyz*.5+.5;
  vec2 edges = abs(p.xy*2.-1.);
  float fade = smoothstep(.84,.995,max(edges.x,edges.y));
  if(fade >= .999 || p.z >= 1. || p.z <= 0.)return 1.;
  float bias=.000032+uBias*(2.2-1.28*amount);
  vec2 uv=p.xy/uTexel-.5;
  vec2 f=fract(uv);
  vec2 a=(floor(uv)+.5)*uTexel;
  float d=p.z-bias;
  float s1=step(d,texture2D(uDepth,a).r);
  float s2=step(d,texture2D(uDepth,a+vec2(uTexel,0)).r);
  float s3=step(d,texture2D(uDepth,a+vec2(0,uTexel)).r);
  float s4=step(d,texture2D(uDepth,a+vec2(uTexel)).r);
  float lit=mix(mix(s1,s2,f.x),mix(s3,s4,f.x),f.y);
  return mix(lit,1.,fade);
}
float seam(float t,float width) {
  float d = abs(fract(t+.5)-.5);
  float aa = max(fwidth(t)*.55,.003);
  return (1.-smoothstep(width-aa,width+aa,d))*(1.-smoothstep(.42,1.,aa));
}
vec3 season(vec3 c,float blossom) {
  float y=dot(c,vec3(.24,.6,.16));
  float gold=smoothstep(.30,.65,y);
  if (uSeason < .5) return c;
  if (uSeason < 1.5)
    return mix(c*vec3(.83,1.,1.04),vec3(.34,.58,.29)*(.4+y*.83),blossom);
  if (uSeason < 2.5)
    return mix(vec3(.68,.23,.115),vec3(1.,.77,.27),gold)*(.47+y*.86);
  return mix(vec3(.33,.43,.42),vec3(.96,.96,.92),smoothstep(.22,.56,y));
}
void main() {
  vec3 N=normalize(vNormal);
  vec3 P=vWorld;
  vec3 V=normalize(cameraPosition-P);
  float distanceToCamera=length(cameraPosition-P);
  vec2 uv=vSurface.xy;
  float type=floor(vSurface.z+.5);
  if(uMirrorPass && (P.y<=uLakeLevel+.003 || type==22.))discard;
  vec2 axis=vec2(P.x-P.z*.71,P.y+P.z*.45+P.x*.21);
  float direct=max(0.,dot(N,uSun));
  float shadow=shadowAt(N,direct);
  float sky=clamp(.65+N.y*.35,0.,1.);
  float gloss=0.;
  float diffuse=direct*shadow;
  float scatter=0.;
  vec3 base=vTint;
  if(type>=18.&&type<=20.) {
    vec4 group=texture2D(uLeaves,uv);
    if(group.a<.47)discard;
    type-=5.;
    base=mix(base,vec3(1.,.96,.91),group.g*(type==14.?.35:.13));
    base*=.62+group.r*.61;
  }
  float tex=noiseAt(axis*.026);
  float speckle=noiseAt(axis*.38);
  float grain=(tex-.5)*.088+(speckle-.5)*.058;
  if(type==1. || type==16.) {
    bool brick=type==16.;
    vec2 b=vec2(P.x+P.z,P.y)*(brick?vec2(2.94,7.36):vec2(.75,1.42));
    b.x+=.5*mod(floor(b.y),2.);
    float mortar=max(seam(b.x,brick?.016:.009),seam(b.y,brick?.028:.017));
    base*=1.+grain-.079*mortar;
    if(brick)base*=.956+noiseAt(floor(b)*.047)*.088;
  } else if(type==2.) {
    float u=uv.x*3.24;
    float amp=1.-smoothstep(.16,1.2,fwidth(u));
    float roll=.5+.5*cos(u*6.28318);
    base*=1.+amp*(roll*.25-.105)-.112*seam(uv.y*2.36,.031)+grain*.72;
    gloss=(.055+.08*roll*amp)*direct+.047*sky;
    base=mix(base,vec3(.83,.91,.91),step(2.5,uSeason)*.65);
  } else if(type==3.) {
    vec2 inPane=fract(uv);
    float lattice=max(seam(uv.x,.038),seam(uv.y,.04));
    float glint=smoothstep(.26,.83,1.-abs(dot(V,N)));
    base=base*vec3(.78,.87,.89)+vec3(.1,.13,.14)*(inPane.y*.65+glint)+grain;
    base=mix(base,vec3(.23,.2,.155),lattice*.79);
    gloss=.115*sky+glint*.13;
    base=mix(base,vec3(1.,.65,.26),uDusk*.74*(1.-lattice));
  } else if(type==25.) {
    // Subdivide bays into sills, transoms and panes while keeping the main
    // campus mesh small. A projecting frame is added in the nearby model.
    vec2 p=fract(uv);
    vec2 aa=min(vec2(.22),fwidth(uv)*.52+.002);
    vec2 d=abs(p-vec2(.5,.512));
    vec2 opening=1.-smoothstep(vec2(.392,.323)-aa,vec2(.392,.323)+aa,d);
    float pane=opening.x*opening.y;
    float mullion=max(seam(uv.x*3.,.022),seam(uv.y-.664,.012));
    float light=hash(floor(uv));
    vec3 glass=mix(vec3(.057,.107,.118),vec3(.134,.223,.24),p.y*.64+light*.36);
    glass=mix(glass,vec3(.92,.58,.25),uDusk*(.25+.7*step(.38,light)));
    glass=mix(glass,vec3(.22,.247,.244),mullion);
    base=mix(base*(1.+grain-.08*seam(uv.y,.012)),glass,pane);
    gloss=pane*(.051+.1*(1.-abs(dot(N,V))));
  } else if(type==24.) {
    // Reflected sky and a broken canopy line across tinted curtain walls.
    vec3 ray=reflect(-V,N);
    float leafLine=noiseAt(vec2(ray.x+ray.z*.37,ray.y)*.72+P.xy*.014);
    float openSky=smoothstep(.015,.19,ray.y+leafLine*.28-.11);
    float frame=max(seam(uv.x,.016),seam(uv.y,.012));
    vec3 tint=mix(vec3(.113,.209,.14),vec3(.49,.76,.88),openSky);
    float raking=1.-abs(dot(N,V));
    base=mix(base,tint,.21+.17*raking);
    base+=grain*.46+.063*fract(uv.y);
    base=mix(base,vec3(.143,.178,.165),.74*frame);
    base=mix(base,vec3(.87,.71,.47),uDusk*.55*(1.-frame));
    gloss=(.09*sky+.12*raking)*(1.-frame);
    diffuse=.3+.43*diffuse;
  } else if(type==23.) {
    // Frosted horticultural glass. The white glazing bars catch light
    // independently of the bluish canopy and the plants visible beneath it.
    float bars=max(seam(uv.x,.023),seam(uv.y,.026));
    float edgeLight=pow(1.-abs(dot(V,N)),2.);
    float plants=noiseAt(P.xz*.032+P.y*.021);
    float green=smoothstep(.12,.75,plants+grain);
    float overhead=smoothstep(.22,.73,N.y);
    vec3 foliage=mix(vec3(.133,.233,.147),vec3(.44,.585,.26),green);
    base=mix(foliage,base,.39+.34*overhead+.15*edgeLight);
    base=mix(base,vec3(.89,.91,.86),bars*.77);
    gloss=(.059+.084*edgeLight+.13*pow(max(0.,dot(reflect(-V,N),uSun)),9.))*(1.-bars);
    diffuse=.44+.35*diffuse;
  } else if(type==4. || type==8. || type==17.) {
    vec2 stone=P.xz*vec2(.78,1.24);
    float gap=type==4.?max(seam(stone.x,.009),seam(stone.y,.015)):0.;
    base*=1.+grain*1.5-gap*.123;
    if(abs(P.y-23.12)<.1&&P.z>63.&&P.z<107.&&P.x>-117.&&P.x<266.&&uSeason<.5) {
      vec4 petal=texture2D(uLeaves,fract(P.xz*.153)*.5+.5);
      base=mix(base,vec3(1.,.68+.23*petal.g,.75+.21*petal.g),petal.a*.94);
    }
  } else if(type==5.) {
    vec2 plan=(P.xz+vec2(940.,640.))/2048.;
    vec3 lawn=texture2D(uGround,clamp(plan,.001,.999)).rgb;
    if(any(lessThan(plan,vec2(.0)))||any(greaterThan(plan,vec2(1.)))) lawn=vec3(.52,.65,.4);
    float growing=smoothstep(-.01,.16,lawn.g-lawn.b-.03);
    float relief=noiseAt(P.xz*.00083)+.36*noiseAt(P.xz*.011);
    base=lawn*(.869+.19*relief+grain*1.37);
    if(uSeason>1.5) base=mix(base,season(base*.86,0.),.64*growing);
    if(uSeason>.5 && uSeason<1.5) base*=mix(vec3(1.),vec3(.81,.98,.92),growing);
    base=mix(vec3(.86,.83,.66),base,smoothstep(-.4,1.1,P.y));
  } else if(type==22.) {
    vec2 r=P.xz*vec2(.032,.16);
    float waves=noiseAt(r+uTime*.009)+noiseAt(r*.34-uTime*.006)-1.;
    float fresnel=pow(1.-clamp(V.y,0.,1.),2.);
    vec2 uv=gl_FragCoord.xy/max(vec2(1.),uViewport);
    vec2 warp=vec2((noiseAt(r*1.41)-.5)*.018,waves*.027);
    vec3 image=texture2D(uReflection,vec2(uv.x,1.-uv.y)+warp).rgb;
    if(uViewport.x<1.||uLakeLevel<0.)image=vec3(.61,.78,.79);
    base=mix(base,image*vec3(.9,1.,1.06),.24+fresnel*.42);
    base+=waves*.105+smoothstep(.41,.75,waves)*.26;
    diffuse=.59;
  } else if(type==6.&&uLakeLevel<0.&&P.y<0.) {
    // A soft, wind-ruffled reflection at the pier. Tiny ripples fade with
    // distance so the water does not sparkle excessively when viewed from above.
    vec2 r=vec2(P.x*.84+P.z*.54,P.z*.84-P.x*.54);
    float ripple=noiseAt(r*vec2(.018,.139)+uTime*.009)-.5;
    float wave=noiseAt(r*vec2(.006,.045)-uTime*.005)-.5;
    float slope=wave*.58+ripple*(1.-.58*smoothstep(38.,200.,distanceToCamera));
    vec2 uv=gl_FragCoord.xy/max(vec2(1.),uViewport);
    float fr=pow(1.-clamp(V.y,0.,1.),2.);
    vec3 image=uViewport.x>0.?texture2D(uReflection,vec2(uv.x,1.-uv.y)+vec2(wave*.012,slope*.033)).rgb:vec3(.66,.8,.89);
    base=mix(vec3(.225,.55,.589),image*vec3(.86,.98,1.05),.255+.45*fr);
    base+=slope*.16+smoothstep(.32,.47,slope)*.39;
    diffuse=.28+.33*shadow;
    if(uDawn){
      vec2 ray=normalize(-V.xz);
      float across=abs(ray.x*uSun.z-ray.y*uSun.x);
      float glitter=(1.-smoothstep(.0,.037+V.y*.28,across))*smoothstep(.62,.92,dot(ray,uSun.xz));
      float trail=glitter*(.48+smoothstep(-.16,.32,slope)*1.6);
      base=mix(base,vec3(.93,.638,.558),.52*fr)+vec3(1.,.775,.37)*trail;
    }
  } else if(type==6.) {
    vec2 r=P.xz*vec2(.004,.024);
    float waves=noiseAt(r+uTime*.006)+noiseAt(r*.44-uTime*.003);
    float fresnel=pow(1.-clamp(V.y,0.,1.),3.);
    base=mix(base,vec3(.77,.9,.93),fresnel*.63);
    base+=vec3(.11,.115,.12)*(waves-.88)+smoothstep(1.46,1.77,waves)*.27;
    diffuse=.59;
  } else if(type==21.) {
    vec2 tile=vec2(uv.x*.78+uv.y*.41,uv.y*1.06);
    float gap=max(seam(tile.x,.009),seam(tile.y,.012));
    float panelTone=hash(floor(tile))-.5;
    base*=1.+grain*1.28+.13*panelTone-.134*gap;
    float grazing=1.-abs(dot(N,V));
    gloss=.04+.085*grazing+.09*max(0.,dot(reflect(-V,N),uSun));
    base=mix(base,vec3(.56,.72,.81),.21*sky);
  } else if(type==7.) {
    vec2 f=abs(fract(uv)-.5);
    float glass=1.-smoothstep(.255,.29,max(f.x,f.y*1.03));
    float windowMix=1.-smoothstep(.3,1.4,max(fwidth(uv.x),fwidth(uv.y)));
    base=mix(base*(1.+grain),vec3(.285,.372,.378),mix(.24,glass*.87,windowMix));
    base*=1.-.09*seam(uv.y,.058);
  } else if(type==12.) {
    base*=.86+noiseAt(vec2((P.x-P.z)*.49,P.y*.039))*.29;
  } else if(type==11.) {
    base*=.92+.11*seam(uv.x,.17);
  } else if(type>=13. && type<=15.) {
    float blossom=type==14.?1.:0.;
    if(type!=15.) base=season(base,blossom);
    else if(uSeason>2.5)base=mix(base,vec3(.81,.86,.86),smoothstep(.24,.86,N.y));
    float cloud=noiseAt(axis*.067);
    float flecks=noiseAt(axis*.165);
    float fleck=smoothstep(.53,.68,flecks)*.18;
    base*=.935+(cloud-.46)*.32+fleck+grain;
    base+=vec3(.055,.05,.024)*smoothstep(.59,.83,cloud);
    float edge=pow(max(0.,1.-abs(dot(N,V))),3.);
    scatter=edge*(.065+.095*blossom);
    diffuse=(.22+.78*max(0.,dot(N,uSun)))*(.42+shadow*.58);
    sky=.67+.33*N.y;
  } else base*=1.+grain*.7;
  vec3 ambient=mix(vec3(.495,.486,.494),vec3(.694,.775,.828),sky);
  vec3 sun=mix(vec3(.505,.398,.26),vec3(.723,.337,.091),uDusk);
  ambient*=mix(vec3(1.),vec3(.76,.673,.737),uDusk);
  vec3 color=base*(ambient+sun*diffuse)+gloss*vec3(.85,1.,1.)+scatter*vec3(1.,.85,.49);
  float start=max(66.,uFocus*.84);
  float fogDepth=max(.0,distanceToCamera-start);
  float density=.00222/(1.+max(.0,uFocus-280.)*.0028);
  density*=1.-.59*smoothstep(73.,98.,cameraPosition.y)*(1.-smoothstep(20.,179.,uFocus));
  float fog=1.-exp(-pow(fogDepth*density,1.38));
  if(type==26.)fog=mix(uDawn?.40:.59,.93,smoothstep(910.,1940.,distanceToCamera));
  vec3 fogTint=mix(uMist,vec3(.52,.77,.79),.24*(1.-uDusk)*(1.-fog));
  color=mix(color,fogTint,fog);
  color+=.009*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(color,1.);
}
