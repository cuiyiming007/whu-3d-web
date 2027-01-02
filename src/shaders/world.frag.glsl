precision highp float;
uniform sampler2D uGround;
uniform sampler2D uNoise;
uniform sampler2D uLeaves;
uniform sampler2D uMotifs;
uniform highp sampler2D uGrove;
uniform sampler2D uCrowns;
uniform sampler2D uDepth;
uniform sampler2D uContact;
uniform vec4 uContactUV;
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
// Use the same four independent stone samples as the software view.
// A single linear noise sequence would line up the pebbles in stripes.
vec4 stoneSamples(vec2 cell) {
  uvec2 p=uvec2(ivec2(cell));
  uvec4 x=uvec4(p.x,p.y+19u,p.x+817u,p.y+31u);
  uvec4 y=uvec4(p.y,p.x-36u,p.y-34u,p.x-13u);
  uvec4 h=(x*19349663u)^(y*73856093u);
  h=(h^(h>>13u))*1597334677u;
  return vec4(h>>16u)*(1./65535.);
}
// Eight volume samples per octave, shared with software/raster.ts. No
// dominant face or seams are introduced on the beak, flutes or tail.
float rockSlice(uvec4 h, vec2 t) {
  h=(h^(h>>13u))*1597334677u;
  vec4 s=vec4(h>>16u)*(1./65535.)-.5;
  return mix(mix(s.x,s.y,t.x),mix(s.z,s.w,t.x),t.y);
}
float mineral(vec3 p,float frequency) {
  vec3 q=(p-dot(p,vec3(2./3.)))*frequency;
  uvec3 a=uvec3(ivec3(floor(q)));
  vec3 t=smoothstep(vec3(0.),vec3(1.),fract(q));
  uvec4 b=((a.x+uvec4(0,1,0,1))*19349663u)^((a.y+uvec4(0,0,1,1))*73856093u);
  return mix(rockSlice(b^(a.z*83492791u),t.xy),rockSlice(b^((a.z+1u)*83492791u),t.xy),t.z);
}
float aggregate(vec3 p,float px,float kind) {
  if(px>.28)return 0.;
  float coarse=mineral(p,2.97)*(1.-smoothstep(.088,.28,px));
  float grit=0.;
  if(px<.061){
    float t=mineral(p,17.19);
    grit=(t*.088-.086*max(0.,-t-.18))*(1.-smoothstep(.012,.061,px));
  }
  bool carved=kind==45.;
  float limit=carved?.008:.013;
  if(px<limit){
    float chip=mineral(p,carved?163.417:106.713);
    float pits=smoothstep(.132,.438,-chip);
    grit+=(chip*.201-pits*.084+.012)*(1.-smoothstep(.002,limit,px));
  }
  if(kind==57.) {
    // Pale flecks, coarser exposed grains and dark patches that wrap
    // continuously around the faces of the two weathered stone lions.
    float fine=1.-smoothstep(.011,.044,px);
    float t=mineral(p,10.62)+.55*mineral(p,32.34)*fine;
    float dark=smoothstep(.105,.378,t-.43*coarse);
    float spots=mineral(p,63.57)*(1.-smoothstep(.003,.021,px));
    return .052+.23*coarse+grit*1.76+.269*spots-.256*dark*(1.-smoothstep(.027,.128,px));
  }
  if(carved){
    float drip=smoothstep(.028,.336,mineral(p*vec3(1.,.24,1.),9.141));
    // Finer light crystals and sparse dark inclusions become visible
    // at arm's length. Drop the small grains before they alias at distance.
    float fines=0.;
    if(px<.0037){
      float chip=mineral(p,378.543);
      fines=(.174*chip-.124*smoothstep(.178,.393,-chip)+.009)*(1.-smoothstep(.0011,.0037,px));
    }
    return .091*coarse+.577*grit+.019-.081*drip+fines;
  }
  return .082*coarse+(kind==27.?grit*1.034:grit*.762);
}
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
float coverageAt(float t,float width,float footprint) {
  float d = abs(fract(t+.5)-.5);
  float px = max(footprint,.003);
  // Integrate the narrow strip over the pixel. An edge several times
  // thinner than the footprint should never occupy half the pixel.
  float coverage = clamp(min(2.*width,.5*px+width-d)/px,0.,1.);
  return coverage*(1.-smoothstep(.56,1.,px));
}
float seam(float t,float width) { return coverageAt(t,width,fwidth(t)); }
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
// Trace the reflected ray against the closest planted crowns. Use the
// height of the intersection, not the eye height or a texture on the
// window. The footprint and branch atlas are shared with raster.ts.
vec4 treeEntry(int i){
  return texelFetch(uGrove,ivec2(i%1024,i/1024),0);
}
float treeReflection(vec3 p,vec3 ray,float footprint){
  float span=length(ray.xz);
  if(span<.23)return 0.;
  vec3 dir=ray/span;
  vec2 grid=(p.xz+dir.xz*10.+vec2(940.,640.))*.125;
  if(any(lessThan(grid,vec2(0.)))||any(greaterThanEqual(grid,vec2(256.))))return 0.;
  vec2 bin=treeEntry(int(grid.x)+256*int(grid.y)).xy;
  float hit=0.;
  for(int i=0;i<16;i++){
    if(i>=int(bin.y))break;
    vec4 tree=treeEntry(int(bin.x)+i);
    vec2 delta=tree.xz-p.xz;
    float t=dot(delta,dir.xz);
    if(t<.31||t>21.)continue;
    float side=dot(delta,vec2(dir.z,-dir.x));
    float d2=(t-10.)*(t-10.)+side*side;
    if(d2>=121.)continue;
    int shape=int(tree.w),kind=shape&3;
    vec2 size=vec2((shape>>2)&1023,shape>>12)*(1./32.);
    vec2 p0=vec2(.5,1.)+vec2(side,tree.y-p.y-t*dir.y)/size;
    if(any(lessThan(p0,vec2(.004)))||any(greaterThan(p0,vec2(.996))))continue;
    vec2 uv=(p0+vec2(kind&1,kind>>1))*.5;
    float lod=clamp(log2(max(.5,footprint*208./min(size.x,size.y))),0.,3.);
    vec2 toneRG=textureLod(uCrowns,uv,lod).rg;
    float tone=toneRG.g-toneRG.r;
    if(tone>0.){
      if(kind==1&&uSeason<.5)tone*=.48;
      else if(kind<3&&uSeason>2.5)tone*=.45;
      else if(kind<3&&uSeason>1.5)tone*=.87;
    }
    tone*=(1.-smoothstep(58.,121.,d2))*smoothstep(.31,1.68,t);
    if(abs(tone)>abs(hit))hit=tone;
    if(abs(hit)>.93)break;
  }
  return hit;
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
  float clearPane=0.;
  vec3 base=vTint;
  if(type>=18.&&type<=20.) {
    vec4 group=texture2D(uLeaves,uv);
    if(group.a<.47)discard;
    type-=5.;
    base=mix(base,vec3(1.,.96,.91),group.g*(type==14.?.35:.13));
    base*=.62+group.r*.61;
  }
  float pixel=max(length(dFdx(P)),length(dFdy(P)));
  bool masonry=type==1.||type==9.||type==27.||type==28.||type==29.||type==45.||type==53.||type==81.||type==82.||type==55.||type==76.||type==57.||type==64.;
  float mineralGrain=masonry?aggregate(P,pixel,type):0.;
  float tex=noiseAt(axis*.026);
  float speckle=noiseAt(axis*.38);
  float grain=(tex-.5)*.088+(speckle-.5)*.058;
  if(type==64.) {
    // Stains spread across the shell in world space. Narrow rivulets
    // follow its meridians, converging towards the glazed centre.
    float age=mineral(P,2.167)+.72*mineral(P,7.47);
    float wash=mineral(vec3(uv,P.y*.184),6.793);
    float line=mineral(vec3(uv,P.y*.071),24.631);
    float rain=smoothstep(.041,.382,wash+.723*line)*(1.-smoothstep(.038,.162,pixel));
    float stain=smoothstep(.105,.457,age+.26*wash)*(1.-smoothstep(.127,.492,pixel));
    base*=1.027+mineralGrain-stain*vec3(.097,.116,.137)-.088*rain;
  } else if(type==63.||type==73.) {
    // The broad folded seams on the sports hall run at 21 per bay.
    bool rib=type==73.;
    float t=uv.x*(rib?2.5:2.106);
    float fade=1.-smoothstep(.257,.96,fwidth(t));
    float joint=seam(t,rib?.058:.024);
    float lip=seam(t+(rib?.092:.047),rib?.049:.028);
    float sheet=hash(vec2(floor(t),0.))-.5;
    base*=.961+grain*.268+fade*(.053*sheet+.11*lip-.319*joint);
    gloss=(rib?.046:.078)*sky+.085*fade*lip-.031*fade*joint;
    if(rib){
      float accent=seam(t/3.,.031),rim=seam(t/3.+.046,.028);
      base*=1.+fade*(.114*lip-.129*joint)-.326*accent+.347*rim;
      gloss+=.064*(1.-abs(dot(N,V)))*sky;
    }
    base=mix(base,vec3(.79,.84,.85),step(2.5,uSeason)*.56*max(0.,N.y));
  } else if(type==31.) {
    vec2 p=uv;
    p.x+=mod(floor(p.y),2.)*.5;
    float joint=max(seam(p.x,.016),seam(p.y,.027));
    float lip=seam(p.y+.045,.022);
    float tile=hash(floor(p))-.5;
    base*=.956+grain+.119*tile+.072*lip-.243*joint;
    float view=1.-abs(dot(N,V));
    gloss=(.079*sky+.067*view+.053*lip)*(1.-joint);
    base=mix(base,vec3(.79,.84,.85),step(2.5,uSeason)*.56*max(0.,N.y));
  } else if(type==48.||type==62.) {
    // Polished stone. Two vein widths follow the same irregular
    // fold in the block, across the returns at the sides of the arches.
    float fade=1.-smoothstep(.049,.171,pixel);
    if(fade>0.){
      vec3 pos=P*vec3(.891,.42,.937);
      float t=mineral(pos,1.834)+.21*mineral(P,5.31)+.077*mineral(P,21.917);
      float r=abs(fract(dot(P,vec3(.911,-.285,.776))+.564*t)-.5);
      float vein=.39*(1.-smoothstep(.009,.069,r))+.61*(1.-smoothstep(.001,.016,r));
      vec3 trace=type==62.?vec3(.35,.32,.296):vec3(.829,.854,.817);
      base=mix(base*(1.+(type==62.?.37:.81)*fade*t),trace,(.336+.49*t)*fade*vein);
    }
    gloss=.027+.063*(1.-abs(dot(N,V)));
  } else if(type==30.||type==66.||type==80.) {
    bool pointed=type==80.;
    // Pebble-dashed gables use much smaller, nearly round stones.
    vec2 field=type==66.?uv*vec2(14.63,10.77):uv;
    // Rubble retaining walls. The gap between the nearest two stones
    // sets the mortar and a narrow recessed edge. Continue through stair joints.
    float chip=noiseAt(field*vec2(.038,.045));
    vec2 p=field*vec2(2.075,2.861)+vec2(tex,.7*chip+.3*speckle)*.156;
    // On the track wall the fillet is a raised, pale line on a wide
    // dark bed. Break the arrises by less than the width of the fillet.
    if(pointed)p+=vec2(chip-.5,noiseAt(field*.097)-.5)*.098;
    vec2 cell=floor(p);
    float d=5.,e=5.,tone=.5,rust=.5;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 a=cell+vec2(float(i),float(j));
      vec4 samples=stoneSamples(a);
      vec2 t=a+.076+samples.xy*.848-p;
      float dist=dot(t,t);
      if(dist<d){e=d;d=dist;tone=samples.z;rust=samples.w;}
      else e=min(e,dist);
    }
    // A light fillet of lime in the darker bevel between mineral faces.
    float aa=min(.24,.53*(fwidth(p.x)+fwidth(p.y)));
    float joint=1.-smoothstep(.035-aa,.078+aa,e-d);
    float bevel=1.-smoothstep(.079-aa,.227+aa,e-d);
    float fade=1.-smoothstep(.305,.786,max(fwidth(p.x),fwidth(p.y)));
    if(pointed){
      // Convert squared distances to a gap in cell units so the small
      // stones don't grow chalky corners. Filter out the line first.
      float gap=(sqrt(e)-sqrt(d))*.5;
      float edge=min(.114,.48*aa);
      float lime=1.-smoothstep(.015-edge,.041+edge,gap);
      float bed=1.-smoothstep(.043-edge,.109+edge,gap);
      float wash=noiseAt(field*vec2(.0091,.0018));
      float flakes=noiseAt(field*.174);
      float stains=smoothstep(.52,.87,wash+.29*(chip-.5));
      base*=1.+fade*((tone-.5)*vec3(.514,.524,.559)+(rust-.5)*vec3(.273,.016,-.156)
        +.409*(chip-.5)-.431*bed);
      base=mix(base,vec3(.932,.88,.796),(.917+.277*(wash-.5))*lime*fade);
      base*=1.+fade*(grain*2.12+.467*(flakes-.5)-.356*stains)+3.46*aggregate(P,pixel,type);
    }else{
      base*=1.+grain*1.72+fade*((tone-.5)*vec3(.486,.49,.591)
        +(rust-.5)*vec3(.214,-.06,-.183)+.14*(chip-.5)-.272*bevel);
      base=mix(base,vec3(.841,.79,.71),.591*joint*fade);
      base*=1.+1.97*aggregate(P,pixel,type);
    }
  } else if(type==9.) {
    // Lime wash on sheltered plaster. Use distances from the foot of
    // the wall and the corners for splash marks and dark rain streaks.
    vec2 q=vec2(P.x-.58*P.z+uv.x*.671,P.y+.211*P.z);
    float wash=.55*noiseAt(q*.011)+.29*noiseAt(q*.036)+.16*noiseAt(q*.097);
    float drip=noiseAt(q*vec2(.017,.002));
    float age=smoothstep(.54,.819,wash+.166*(drip-.431)+.164*(1.-smoothstep(.05,1.41,uv.y)));
    base*=1.+.961*mineralGrain+.122*(wash-.46)-age*vec3(.174,.144,.178);
  } else if(type==53.||type==81.||type==82.) {
    // Exposed stucco. V covers the full wall from plinth to cornice.
    // Rain marks in the lee of the coping follow gravity around returns.
    float t=P.x-.712*P.z;
    vec2 q=vec2(t,P.y);
    float wash=noiseAt(q*vec2(.00513,.0042))*.66+noiseAt(q*.0237)*.34;
    float thin=noiseAt(vec2((P.x*7.3+P.z*11.7)/256.,P.y*.0034));
    float drip=.48*thin+.52*noiseAt(q*vec2(.0127,.0018));
    float streak=smoothstep(.392,.774,drip)*smoothstep(.526,.993,uv.y);
    float damp=smoothstep(.57,.838,wash+.112*(thin-.3)+.151*(1.-smoothstep(.05,.29,uv.y)));
    float fade=1.-smoothstep(.074,.36,pixel);
    float vein=abs(noiseAt(q*.0136)+noiseAt(q*.054)*.33-.624);
    float crack=(1.-smoothstep(.0,.017+pixel*1.1,vein))*smoothstep(.476,.63,wash);
    base*=1.02+mineralGrain+.153*(wash-.483)-.137*damp-.189*streak-fade*.083*crack;
    if(type==82.) {
      // Unsheltered faces below a projecting cap or window sill. Water
      // darkens a broad band, then collects into thin, irregular trails.
      float rivulet=noiseAt(vec2(t*21.7/256.,P.y*.0027));
      float wet=.53*thin+.47*rivulet;
      float trace=smoothstep(.661,.989,uv.y+.47*(wet-.57)+.33*(wash-.53));
      float seam=1.-smoothstep(.0,.008+pixel*.61,vein);
      float soot=trace*(.078+.214*smoothstep(.27,.71,wet));
      float plaster=mineral(P,27.39)+.794*mineral(P,13.572);
      float grain=(1.-smoothstep(.032,.139,pixel))*.137*plaster;
      base*=.985+grain-fade*(soot+.136*damp+.236*seam+.204*(.53-wash))+.078*streak;
    }
    if(type==81.) {
      // U counts the leaves, V rises from the foot of the relief to
      // the coping. Dark trails run down the cuts between adjacent leaves.
      float gap=abs(fract(uv.x+.5)-.5);
      float flank=.024+.13*uv.y*uv.y;
      float edge=1.-smoothstep(.0,flank+.057,gap);
      float stain=smoothstep(.188,.916,uv.y+.48*(thin-.5)+.53*(wash-.5));
      float trace=.52+.43*drip;
      base*=1.-fade*edge*trace*vec3(.61,.63,.55)*(.47+.84*stain);
    }
  } else if(type==55.||type==76.) {
    // Small exposed aggregate, staggered saw cuts, runoff below the ledges.
    vec2 b=uv*vec2(1.064,2.758);
    b.x+=mod(floor(b.y),2.)*.5;
    // The two porches at 蝶楼 have deep cut lines in the aggregate
    // finish. The pressed horizontal grooves are wider than the stops.
    bool scored=type==76.;
    float cut=max(seam(b.x,scored?.0068:.005),seam(b.y,scored?.023:.014));
    float rim=max(seam(b.x+(scored?.012:.009),.004),seam(b.y+(scored?.035:.026),.011));
    float stain=.62*noiseAt(uv*vec2(3.243,.887)/256.)+.38*noiseAt(uv*vec2(9.63,4.27)/256.);
    float wear=smoothstep(.511,.842,stain);
    float chip=1.-smoothstep(.004,.025,pixel);
    float patina=.075*(hash(floor(b))-.5)+(scored?.071:.052)*rim-(scored?.356:.227)*cut;
    base*=1.017+mineralGrain*1.04-.118*wear+.152*chip*(speckle-.5)+patina*(1.-smoothstep(.06,.18,pixel));
  } else if(type==28.||type==29.) {
    // Fine dressed blocks and unjointed aggregate render have a common
    // weathering pattern. Use face distance for joints on oblique walls.
    float runoff=.61*noiseAt(vec2(P.x*1.707+P.z*1.11,P.y*.46)/256.)
                +.39*noiseAt(vec2(P.z*3.711-P.x*2.17,P.y*.751)/256.);
    base*=1.011+mineralGrain-.076*smoothstep(.529,.921,runoff);
    if(type==28.){
      vec2 b=uv*vec2(.845,1.73);
      b.x+=mod(floor(b.y),2.)*.5;
      float mortar=max(seam(b.x,.009),seam(b.y,.016));
      float dressed=max(seam(b.x+.019,.008),seam(b.y+.031,.013));
      base*=1.+(1.-smoothstep(.1,.3,pixel))*(.072*(hash(floor(b))-.5)+.047*dressed-.139*mortar);
    }
  } else if(type==1.) {
    vec2 b=uv*vec2(.75,1.42);
    b.x+=.5*mod(floor(b.y),2.);
    float joint=max(seam(b.x,.009),seam(b.y,.017));
    base*=1.+mineralGrain+(1.-smoothstep(.106,.28,pixel))*(.072*(hash(floor(b))-.5)-.134*joint);
  } else if(type==16. || type==44. || type==52. || type==69.) {
    // Flemish bond on the hillside houses and in the dormitory courts. Each long face alternates with
    // a short header. Measure the footprint before offsetting alternate rows.
    bool bond=type!=16.,repointed=type==69.,lime=type==52.||repointed;
    float row=bond?uv.y*(lime?14.08:16.06):P.y*12.82;
    float along=uv.x*(bond?2.661:3.854);
    float dx=fwidth(along),dy=fwidth(row);
    float col=along+.5*mod(floor(row),2.);
    float vertical=coverageAt(col,bond?.011:.016,dx);
    if(bond)vertical=max(vertical,coverageAt(col+.33333,.011,dx));
    float mortar=max(vertical,coverageAt(row,.058,dy));
    float lip=coverageAt(row+.091,.042,dy);
    vec2 unitCell=vec2(2.*floor(col)+(bond?step(.66667,fract(col)):0.),floor(row));
    float t=hash(unitCell)-.5;
    float fade=1.-smoothstep(.37,1.13,max(dx*2.,dy));
    float age=noiseAt(vec2(uv.x*.019,P.y*.008));
    float edge=lime?.452:(bond?mix(-.274,.235,smoothstep(.34,.663,age)):.114);
    base*=1.+grain*(bond?1.47:1.)+fade*((lime?.364:.163)*t+edge*mortar+.073*lip);
    if(lime)base*=vec3(.934,.94,.943)+vec3(.248,.157,.064)*(age-.5);
    if(repointed){
      // In the light wells a chalky wash laps over the edge of
      // individual darker bricks. Keep the joints in wall metres.
      float fleck=noiseAt(vec2(uv.x,P.y)*.357)-.5;
      float wet=smoothstep(.44,.71,age+.38*fleck);
      float wash=max(mortar,.72*coverageAt(row+.011,.097,dy));
      float chalk=clamp((.27+.69*wet)*wash+.52*mortar,0.,1.);
      base*=mix(.849+.241*t+.152*fleck,1.,1.-fade);
      base=mix(base,vec3(.931,.883,.811)+grain+.211*fleck,fade*chalk);
    }
  } else if(type==46.||type==47.) {
    // A fine screen-door sample leaves the scenery and other jets visible
    // through the thinning mist, including in the water's reflection.
    float drop=hash(gl_FragCoord.xy+floor(P.xz*29.)*vec2(7.103,3.407));
    if(drop>(type==46.?.47:.083))discard;
    diffuse=.51+.271*direct;
    sky=.887;
    gloss=.079;
  } else if(type==27.||type==45.||type==57.) {
    // Mineral grains continue across the joints between carved sections.
    base*=.993+mineralGrain;
    if(type==45.)diffuse=.095+.89*diffuse;
    gloss=.02*sky;
  } else if(type==79.) {
    // The shaded flight at No. 1 has ochre damp marks under a pale
    // continuous nosing. Sample in space to wrap the stain at corners.
    if(pixel<.181){
      float fade=1.-smoothstep(.016,.181,pixel);
      float wet=mineral(P,5.37)+.724*mineral(P,17.91)+.47*mineral(P,46.43);
      float moss=smoothstep(-.084,.356,wet)*fade;
      base*=vec3(1.)-moss*vec3(.18,.163,.341);
      base*=1.+fade*(.229*wet+.507*mineral(P,91.3));
    }
    gloss=.013*sky;
  } else if(type==78.) {
    // Old cast-in-place concrete viewed from below. Narrow boards
    // leave a much longer trace than the occasional patched joint.
    float run=uv.x*5.86,board=floor(run);
    float joint=uv.y*.69+hash(vec2(board,44.));
    float form=max(seam(run,.023),.79*seam(joint,.003));
    float wet=noiseAt(uv*vec2(.034,.0046));
    float wash=noiseAt(uv*.014);
    float stain=smoothstep(.51,.81,.615*wet+.385*wash);
    float visible=1.-smoothstep(.021,.217,pixel);
    base*=.985+grain*1.867+visible*(.157*(hash(vec2(board,floor(joint)))-.5)-.256*form-.231*stain);
  } else if(type==35.) {
    vec2 p=vec2(.9*uv.x+.436*uv.y,.9*uv.y-.436*uv.x);
    float row=floor(p.y*7.35);
    float col=p.x*.286+hash(vec2(row,12.));
    float lines=max(seam(p.y*7.35,.042),seam(col,.0015));
    float grainLine=noiseAt(p*vec2(.005,.163))-.5;
    float strength=1.-smoothstep(.02,.157,fwidth(p.y));
    base*=1.+grain+strength*(grainLine*.28-.2*lines+.155*(hash(vec2(floor(col),row))-.5));
  } else if(type==34.) {
    // Flush cladding panels. Each face supplies its own panel count so
    // corners, lintels and adjacent shafts can share continuous joints.
    float joint=max(seam(uv.x,.012),seam(uv.y,.013));
    float lip=max(seam(uv.x+.018,.009),seam(uv.y+.018,.009));
    base*=.993+grain*.51+.034*(hash(floor(uv))-.5)-.383*joint+.072*lip;
    gloss=(.02*sky+.038*direct)*(1.-joint);
  } else if(type==74.) {
    // Hollow units in the spandrels of Dangdai. The clay webs line
    // up in both directions, including on the chamfer at the corner.
    vec2 t=abs(fract(uv)-.5);
    float fade=1.-smoothstep(.18,.96,max(fwidth(uv.x),fwidth(uv.y)));
    float inset=max(t.x/.37,t.y/.311);
    float hole=1.-smoothstep(.81,1.032,inset);
    float lip=1.-smoothstep(.051,.301,abs(inset-1.1));
    float joint=max(seam(uv.x,.045),seam(uv.y,.069));
    float sill=1.-smoothstep(.179,.363,fract(uv.y));
    base*=mix(.809,1.027-.596*hole+.074*lip+.255*sill*hole-.139*joint,fade)+grain*.57;
  } else if(type==39.) {
    // Staggered grey brick screens. The top of each opening is dark,
    // the sill catches light. Keep the mean tone at a distance.
    vec2 t=uv*vec2(2.884,5.592);
    float fade=1.-smoothstep(.25,.9,max(fwidth(t.x),fwidth(t.y)));
    t.x+=.5*mod(floor(t.y),2.);
    vec2 q=abs(fract(t)-.5);
    float hole=1.-smoothstep(.79,1.04,max(q.x/.334,q.y/.292));
    float sill=step(.183,fract(t.y))*step(fract(t.y),.26);
    base*=mix(.794,1.018-hole*(.59-.41*sill)-.08*seam(t.y,.054),fade)+grain*.58;
  } else if(type==38.) {
    // Small horizontal plant-room grilles have a bright folded lip and a
    // deep slot. At a distance the two blend into a single dark surface.
    float t=uv.y*10.4;
    float a=1.-smoothstep(.29,.81,fwidth(t));
    float lip=seam(t+.19,.094);
    base*=.97+a*(.24*fract(t)+.37*lip-.55*seam(t,.17))+grain*.33;
    gloss=.027*sky*a*lip;
  } else if(type==54.) {
    // Open concrete paving. Cut a chamfer at each corner of the grass
    // cell. Fade the openings together at a grazing angle.
    vec2 t=uv*vec2(3.69,4.817);
    vec2 q=abs(fract(t)-.5);
    float h=max(max(q.x,q.y),.578*(q.x+q.y));
    float fade=1.-smoothstep(.13,.73,max(fwidth(t.x),fwidth(t.y)));
    float f=hash(floor(t));
    float patchiness=noiseAt(P.xz*.0049);
    float hole=1.-smoothstep(.319,.393,h);
    float edge=1.-smoothstep(.018,.052,abs(h-.352));
    vec3 turf=mix(vec3(.842,.74,.573),vec3(.571,.78,.363),smoothstep(.339,.715,patchiness+.153*(f-.5)));
    vec3 fill=mix(vec3(1.071,1.036,1.039),turf*(.896+.139*f+grain*3.3),hole);
    base*=mix(mix(vec3(1.),turf,.377),fill-edge*.212+grain,fade);
  } else if(type==37.||type==60.) {
    // Narrow horizontal facing tiles and the much smaller 2:1 tiles at
    // Fengyuan. The latter have very fine, near-white joints.
    bool small=type==60.;
    vec2 t=uv*(small?vec2(9.84,19.71):vec2(4.89,15.67));
    float a=1.-smoothstep(.31,.93,max(fwidth(t.x),fwidth(t.y)));
    t.x+=.5*mod(floor(t.y),2.);
    float edge=max(seam(t.x,small?.024:.016),seam(t.y,.037));
    base*=.988+grain*(small?.331:.7)+a*(.093*(hash(floor(t))-.5)-(small?.217:.367)*edge);
    gloss=(small?.028:.023)*sky;
  } else if(type==33.) {
    // White ceramic facing. Keep the thin grout separate from the more
    // widely spaced horizontal joints between sheets of vertical tiles.
    vec2 t=uv*vec2(17.,3.4);
    float a=1.-smoothstep(.22,.66,fwidth(t.x));
    float b=1.-smoothstep(.21,.71,fwidth(t.y));
    float tone=noiseAt(floor(t)*.051)-.5;
    float edge=max(seam(t.y,.015)*b,seam(t.x,.043)*a);
    base*=.98+.056*a*tone+grain*.6-.217*edge+.041*seam(t.y+.044,.012)*b;
    gloss=(.022+.018*a*tone)*sky+.024*direct;
  } else if(type==65.) {
    // Each grey pressed tile has two shallow rolls. The lip casts a
    // continuous shadow across them, strongest just under the overlap.
    float u=uv.x/.207, v=uv.y/.312;
    float roll=1.-2.*abs(fract(2.*u+.5)-.5);
    float a=1.-smoothstep(.16,1.04,2.*fwidth(u));
    float row=v+.079*a*(roll-.5);
    float dark=seam(row-.036,.078),lip=seam(row+.071,.039);
    float strip=seam(u+.215,.036);
    float tile=hash(floor(vec2(u+.215,row)))-.5;
    float fade=1.-smoothstep(.14,1.,max(fwidth(u),fwidth(v)));
    float age=mineral(P,1.79)+.54*mineral(P,6.73);
    float moss=smoothstep(.212,.503,age+tile*.14*fade)*(1.-smoothstep(.1,.6,pixel));
    base*=1.019+grain+a*(.342*roll-.171)+fade*.223*tile
      -.134*strip-.411*dark+.127*lip;
    base*=1.+moss*vec3(-.078,.021,-.291);
    gloss=.012*direct+.008*sky+.037*a*roll*roll*(1.-dark);
    base=mix(base,vec3(.83,.91,.91),step(2.5,uSeason)*.65);
  } else if(type==32.) {
    // Machine-made clay tiles have square overlaps and a matte surface.
    vec2 p=uv*vec2(3.24,3.38);
    float aa=1.-smoothstep(.16,1.,max(fwidth(p.x),fwidth(p.y)));
    float joint=max(seam(p.x,.032),seam(p.y,.038));
    float overlap=seam(p.y+.083,.029);
    base*=.994+grain*.7+aa*.126*(hash(floor(p))-.5)+.095*overlap-.191*joint;
    gloss=.011*direct+.009*sky;
    base=mix(base,vec3(.83,.91,.91),step(2.5,uSeason)*.65);
  } else if(type==49. && uv.x< -1.5) {
    // 192px square cells, left to right roll / drip, top to bottom
    // memorial pavilion / Sakura Dormitory. The cylinder is UV-local.
    bool dorm=uv.x< -7.5;
    float tileU=uv.x+(dorm?6.:0.);
    bool seal=tileU< -4.5;
    vec2 st=vec2((seal?.75:.25)+.248*(tileU+(seal?6.:3.)),(dorm?.75:.25)-.248*uv.y);
    float mark=texture2D(uMotifs,st).r;
    float relief=(mark-.5333)*(1.-smoothstep(.003,.014,pixel));
    base*=1.+grain+relief*1.083;
    gloss=.067*sky+.137*direct+.155*max(0.,relief);
  } else if(type==49.) {
    // A pair of coiling tendrils above the small medallion, and a
    // continuous border. Filter away first the carving, then the rim.
    bool drop=uv.x>1.5;
    vec2 p=vec2(abs(uv.x-(drop?3.:0.)),uv.y);
    float rim=abs(length(p)-.848);
    float d;
    if(drop){
      // Three pointed petals fill the narrower inverted triangle.
      rim=abs(max(p.y-.779,p.x*1.211-p.y*.42-.678));
      float leaf=length(vec2(p.x*2.48,p.y+.059));
      float tip=length(vec2((p.x-.449)*2.685,p.y-.179));
      d=min(abs(leaf-.521),abs(tip-.336));
    }else{
      vec2 l=p-vec2(.357,.223);
      float spiral=length(l)-.241-atan(l.y,l.x+.00001)*.034;
      float knot=length(p+vec2(0.,.349))-.304;
      float stem=length(vec2(p.x-.041-.115*max(p.y,0.),max(0.,abs(p.y-.32)-.332)));
      float scale=abs(length((p-vec2(.537,-.245))*vec2(1.7,1.))-.187);
      d=min(min(abs(knot),abs(knot+.175)),min(min(abs(spiral),abs(spiral+.21)),min(stem,scale)));
    }
    float r=1.-smoothstep(.029,.091,rim);
    float detail=(1.-smoothstep(.007,.035,pixel))*(1.-smoothstep(.021,.076,d));
    base*=.971+grain+.16*r+.237*detail-.118*(1.-smoothstep(.06,.119,d));
    gloss=.071*sky+.151*direct+.093*max(r,detail);
  } else if(type==83.) {
    // Raised glazed rolls above the shorter, duller pan tiles. The
    // reflection changes with view angle and dies at each mortar joint.
    float across=uv.x*3.24,course=uv.y*2.36;
    float fade=1.-smoothstep(.071,.79,max(fwidth(course),fwidth(across)));
    float joint=seam(course,.024);
    float clay=hash(floor(vec2(across+.5,course)))-.5;
    float skyBand=smoothstep(.02,.67,reflect(-V,N).y);
    float rim=pow(1.-clamp(dot(N,V),0.,1.),2.);
    float sunGlint=pow(max(0.,dot(reflect(-V,N),uSun)),25.);
    base*=.923+grain*.68+fade*(clay*.132-joint*.307+seam(course+.044,.017)*.153);
    gloss=(.019+skyBand*(.075+.086*rim)+.347*sunGlint*shadow)*(.246+.754*fade)*(1.-.83*joint);
    base=mix(base,vec3(.83,.91,.91),step(2.5,uSeason)*.65);
  } else if(type==2.) {
    float u=uv.x*3.24;
    float amp=1.-smoothstep(.16,1.2,fwidth(u));
    float roll=.5+.5*cos(u*6.28318);
    float course=uv.y*2.36;
    float baked=hash(floor(vec2(u+.5,course)))-.5;
    if(base.g-base.r>.118 && base.b-base.r>.066){
      // Glazed barrel rolls. The exposed ends of the overlapping flat
      // tiles are much narrower and more numerous than the roll joints.
      float x=fract(u+.5)-.5,fade=min(.285,fwidth(u)*.55+.004);
      float tube=1.-smoothstep(.285-fade,.295+fade,abs(x));
      float joint=seam(course,.019);
      float lap=course*4.+abs(x)*.246;
      float bed=.082-.49*(1.-smoothstep(.277,.473,abs(x)))-.379*seam(lap,.108)+.144*seam(lap+.15,.065);
      float glaze=.22*roll-.074-.265*joint+.104*seam(course+.039,.018);
      base*=.984+grain*.73+amp*(mix(bed,glaze,tube)+.132*baked);
      float streak=seam(x-.067,.031)*amp*(1.-joint);
      gloss=(.027+.093*roll*roll*amp)*direct+.021*sky+.041*streak;
    }else{
      base*=.991+amp*(roll*.31-.128+.111*baked)-.16*seam(course,.035)+grain*.73;
      gloss=(.042+.112*pow(roll,3.)*amp)*direct+.038*sky+.028*seam(course+.068,.022);
    }
    base=mix(base,vec3(.83,.91,.91),step(2.5,uSeason)*.65);
  } else if(type==71.) {
    // On a pitched lantern the two runs of glass reflect different
    // parts of the sky. A near-vertical view looks through to the truss.
    float across=seam(uv.x,.021);
    float along=seam(uv.y,.034);
    float frame=max(across,along);
    float angle=abs(dot(N,V));
    float sheen=1.-smoothstep(.302,.889,angle);
    if(abs(N.z)>.41)sheen=.213+.787*sheen;
    float light=smoothstep(-.26,.29,reflect(-V,N).y);
    float pane=(hash(floor(uv))-.5)*(1.-smoothstep(.37,.98,fwidth(uv.y)));
    float truss=seam(uv.y+.141,.044)*(1.-sheen);
    base=mix(base,vec3(.579,.747,.852),sheen*(.52+.421*light));
    base*=1.+.134*pane+.137*truss+.183*seam(uv.x-.061,.017);
    base=mix(base,vec3(.157,.224,.262),.782*frame);
    base=mix(base,vec3(.941,.741,.516),uDusk*(.269+pane*.207)*(1.-frame));
    gloss=(.018+.107*sheen+.021*light)*(1.-.93*frame);
  } else if(type==50.) {
    // Thin glazing bars in parallel strips, on a four-sided skylight.
    // Keep each pane readable up close while averaging the grid into a
    // continuous silvery roof on long views from the field.
    float coarse=seam(uv.x,.028);
    float grids=max(coarse,seam(uv.y,.021));
    float frost=hash(floor(uv))-.5;
    float glint=smoothstep(.35,.94,1.-abs(dot(N,V)));
    vec3 ray=reflect(-V,N);
    float skyLight=smoothstep(-.15,.62,ray.y+.23*noiseAt(ray.xz*.19));
    base=mix(base,vec3(.557,.68,.739),.2+.277*skyLight);
    base*=1.047+.059*frost+grain*.38;
    base=mix(base,vec3(.214,.235,.231),grids*.807);
    gloss=(.072*sky+.093*glint+.058*skyLight)*(.98-grids*.792);
    base=mix(base,vec3(.945,.744,.483),uDusk*(.412+.082*frost)*(1.-grids));
  } else if(type==3.||type==51.) {
    vec2 inPane=fract(uv);
    float lattice=max(seam(uv.x,.038),seam(uv.y,.04));
    vec3 wood=vec3(.20,.156,.121);
    if(type==51.) {
      // Red steel casements. The outer two lights alone are divided,
      // and the middle pair are unequal in height.
      float u=uv.x,v=uv.y;
      float bar=max(seam(v-.25,.011),max(seam(v-.4,.011),seam(v-.75,.011)));
      float split=(1.-step(.25,v)*step(v,.75))*seam(u-.5,.027);
      float stile=max(seam(u,.111),seam(v-.009,.056));
      lattice=max(max(stile,split),bar);
      wood=vec3(.406,.148,.173)+.39*grain+.047*bar-.099*seam(u,.009);
    }
    float glint=smoothstep(.26,.83,1.-abs(dot(V,N)));
    vec3 reflected=reflect(-V,N);
    float horizon=noiseAt(vec2(reflected.x-reflected.z*.6,reflected.y)*.155+P.xy*.007);
    float top=smoothstep(.012,.32,reflected.y+horizon*.255-.074);
    vec3 tint=mix(vec3(.106,.19,.157),vec3(.52,.688,.773),top);
    float paneTone=hash(floor(uv))-.5;
    base=mix(base*vec3(.81,.88,.91),tint,.4)+grain*.58+paneTone*.052;
    base=mix(base,wood,lattice*(type==51.?.977:.87));
    clearPane=1.-lattice;
    gloss=(.083*sky+glint*.123+.044*inPane.y)*(1.-lattice);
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
  } else if(type==61.) {
    // Waxed bronze picks up the sky even on the shaded side of the court.
    vec3 R=reflect(-V,N);
    float rim=1.-min(1.,abs(dot(N,V)));
    float open=smoothstep(.07,.85,R.y);
    float key=max(0.,dot(R,normalize(vec3(.28,.79,-.586))));
    float grainScale=1.-smoothstep(.003,.011,pixel);
    float casting=grainScale*(noiseAt(axis*1.209)-.5);
    base*=.917+.103*N.y+.142*casting;
    gloss=.024+.109*open+.096*rim*rim+.141*pow(key,15.);
    diffuse*=.706;
  } else if(type==59.) {
    // Diffuse U-glass. Reflections run along the raised lip of each strip
    // and fade together across several channels at grazing angles.
    float a=1.-smoothstep(.16,.72,fwidth(uv.x));
    float lip=seam(uv.x-.083,.044),joint=seam(uv.x,.036);
    float light=hash(vec2(floor(uv.x),0.))-.5;
    float canopy=smoothstep(-.17,.32,-V.y+light*.037);
    float fresnel=1.-abs(dot(N,V));
    float band=1.-smoothstep(.07,.57,abs(uv.y-.36));
    base*=.878+.151*canopy+.051*band+a*(light*.088-.247*joint);
    base+=uDusk*vec3(.163,.11,.045);
    gloss=.032+fresnel*.056+.088*canopy+lip*.124;
    diffuse=.27+.57*diffuse;
  } else if(type==58.) {
    // Mortared glass bricks. A rounded rim surrounds a rippled, frosted centre.
    vec2 p=abs(fract(uv)-.5);
    float d=.5-max(p.x,p.y);
    float mortar=max(seam(uv.x,.027),seam(uv.y,.027));
    float rim=seam(d-.091,.031);
    float a=1.-smoothstep(.094,.39,max(fwidth(uv.x),fwidth(uv.y)));
    float light=hash(floor(uv))-.5;
    float ripple=noiseAt(uv*.018)-.5;
    base*=.978+.192*light+a*(.193*rim+.52*ripple-.19*(1.-smoothstep(.03,.14,d)));
    base=mix(base,vec3(.39,.398,.38),.8*mortar);
    base+=uDusk*vec3(.16,.073,.013);
    gloss=(.047+.143*rim+.083*sky)*(1.-mortar);
    diffuse=.24+.51*diffuse;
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
    clearPane=1.-frame;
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
  } else if(type==10.) {
    float d=length(vec2(uv.x,max(0.,abs(uv.y)-42.195)));
    float line=abs(d-36.5-clamp(floor((d-36.5)/1.22+.5),0.,6.)*1.22);
    float straight=abs(uv.x-36.5-clamp(floor((uv.x-36.5)/1.22+.5),0.,6.)*1.22);
    if(uv.y> -62.93&&uv.y<53.925)line=min(line,straight);
    float aa=clamp(fwidth(d),.021,1.2);
    float ink=(1.-smoothstep(.038-aa*.5,.038+aa*.5,line))*min(1.,.168/aa);
    base=mix(base,vec3(.94,.92,.867),ink)*(1.+grain*.94);
  } else if(type==85.) {
    // Coarse streaks follow the cut face. A finer light grain bends
    // around the short left shoulder, breaking up the long dark band.
    float fade=1.-smoothstep(.046,.23,pixel);
    if(fade>0.){
      float bend=.447*(1.-smoothstep(-1.45,-.439,uv.x))*smoothstep(.59,1.61,uv.y);
      float s=uv.x-bend+.064*uv.y+.137*mineral(P,2.28)+.031*mineral(P,11.3);
      float dark=1.-smoothstep(.062,.229,abs(s+.364));
      float chalk=1.-smoothstep(.008,.092,abs(s+.555));
      vec3 q=vec3(s,uv.y*.193,0.);
      float ripple=mineral(q,14.87),grit=mineral(P,48.6);
      float pale=smoothstep(.069,.393,ripple+.51*grit+.143*chalk+.177*bend);
      float close=1.-smoothstep(.009,.055,pixel);
      float streak=mineral(q,62.6);
      base*=1.+fade*(.65*mineral(q,3.55)-.42*dark+.29*chalk+.541*ripple+close*(.58*grit+.72*streak));
      base=mix(base,vec3(.89,.86,.79),fade*pale*(.269+.367*close));
    }
  } else if(type==84.) {
    // Square paving across the four landings. Filter along each axis
    // separately so the joints recede smoothly when looking downhill.
    vec2 cell=P.xz/.1125;
    float joint=max(seam(cell.x,.026),seam(cell.y,.026));
    float fade=1.-smoothstep(.033,.146,pixel);
    float variation=hash(floor(cell))-.5;
    float dirt=smoothstep(-.1,.4,mineral(P,.84));
    base*=1.024+grain*1.51-dirt*.108+fade*(.109*variation-joint*.367);
  } else if(type==4. || type==8. || type==17.) {
    vec2 stone=P.xz*vec2(.78,1.24);
    float gap=type==4.?max(seam(stone.x,.009),seam(stone.y,.015)):0.;
    float tone=type==4.?(.042*(hash(floor(stone))-.5)-gap*.134)*(1.-smoothstep(.106,.28,pixel)):0.;
    base*=1.+grain*1.5+tone;
    if(abs(P.y-23.12)<.1&&P.z>63.&&P.z<107.&&P.x>-117.&&P.x<266.&&uSeason<.5) {
      vec4 petal=texture2D(uLeaves,fract(P.xz*.153)*.5+.5);
      base=mix(base,vec3(1.,.68+.23*petal.g,.75+.21*petal.g),petal.a*.94);
    }
  } else if(type==5.||type==36.) {
    vec2 plan=(P.xz+vec2(940.,640.))/2048.;
    // Elevated planting beds keep their own turf. The campus texture
    // includes pavements that can run underneath them.
    vec3 lawn=base;
    if(type==5.){
      lawn=texture2D(uGround,clamp(plan,.001,.999)).rgb;
      if(any(lessThan(plan,vec2(.0)))||any(greaterThan(plan,vec2(1.)))) lawn=vec3(.52,.65,.4);
    }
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
    if(uViewport.x<1.||abs(uLakeLevel-P.y)>.2)image=vec3(.61,.78,.79);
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
  } else if(type==56.) {
    // Continuous red coating on the round columns, with a long reflection
    // from the bright sky and a sharper glint on the sun-facing side.
    float edge=1.-abs(dot(N,V));
    vec2 H=normalize(V.xz+vec2(.37,-.56));
    float band=pow(max(0.,dot(H,N.xz)),91.);
    base*=1.137+grain*.34;
    gloss=.011+.061*edge*edge+.098*band+.166*pow(max(0.,dot(reflect(-V,N),uSun)),38.);
  } else if(type==67.) {
    // Wanlin. The short, diagonal joints are offset one fifth of a panel
    // per course. Differentiate the continuous UVs before cutting the rows.
    float col=uv.x-.217*fract(uv.y);
    float dx=fwidth(uv.x-.217*uv.y),dy=fwidth(uv.y);
    float joint=max(coverageAt(col,.012,dx),coverageAt(uv.y,.007,dy));
    float bevel=max(coverageAt(col-.021,.009,dx),coverageAt(uv.y-.014,.006,dy));
    float tone=hash(floor(vec2(col,uv.y)))-.5;
    // Unshear the surface coordinates before sampling the tool marks.
    vec2 p=vec2(.642*uv.x-.724*uv.y,.976*uv.y);
    float dent=noiseAt(p*.067)-.5;
    float fleck=noiseAt((p+vec2(-p.y,p.x)*.43)*.133)-.5;
    float fade=1.-smoothstep(.025,.116,pixel);
    float dimple=(.307*dent+.216*fleck)*fade;
    float glint=smoothstep(.27,.518,dent+fleck*.67)*fade;
    base*=1.+grain*.548+dimple+tone*.101-.46*joint+.15*bevel;
    float facing=1.-abs(dot(N,V));
    gloss=.027+.072*facing+.119*glint+.092*max(0.,dot(reflect(-V,N),uSun));
    base=mix(base,vec3(.56,.72,.81),.14*sky);
  } else if(type==21.) {
    float gap=max(seam(uv.x,.007),seam(uv.y,.006));
    float panelTone=hash(floor(uv))-.5;
    // The hammered aluminium has small irregular highlights even on a
    // flat panel. Attenuate the high frequencies on distant silhouettes.
    float facets=(noiseAt(uv*.133)-.5)*.24+(noiseAt(uv*.338)-.5)*.14;
    float fade=1.-smoothstep(.02,.122,length(fwidth(uv)));
    base*=1.+grain*1.48+.089*panelTone+fade*facets-.263*gap;
    float grazing=1.-abs(dot(N,V));
    gloss=.04+.085*grazing+.09*max(0.,dot(reflect(-V,N),uSun));
    base=mix(base,vec3(.56,.72,.81),.21*sky);
  } else if(type==7. || type==40.) {
    // One cell is one actual storey and bay. The sill, transom and balcony
    // rail all use the same phase, including over a sloping foundation.
    bool balcony=type==40.;
    vec2 p=fract(uv),aa=min(vec2(.24),fwidth(uv)*.5+.002);
    vec2 radius=balcony?vec2(.44,.302):vec2(.256,.263);
    vec2 delta=abs(p-vec2(.5,balcony?.57:.541))-radius;
    vec2 opening=1.-smoothstep(-aa,aa,delta);
    float windowMix=1.-smoothstep(.3,.96,max(fwidth(uv.x),fwidth(uv.y)));
    float pane=mix(4.*radius.x*radius.y,opening.x*opening.y,windowMix);
    float light=hash(floor(uv)+floor(P.xz*.009));
    float frame=max(seam(uv.x-.5,.012),seam(uv.y-.704,.01));
    if(balcony)frame=max(frame,seam(uv.x*4.,.033));
    vec3 glass=mix(vec3(.046,.09,.102),vec3(.184,.26,.298),light*.56+p.y*.44);
    glass=mix(glass,vec3(.94,.55,.19),uDusk*step(.53,light)*.88);
    glass=mix(glass,vec3(.061,.067,.064),frame*.86);
    float border=seam(max(delta.x,delta.y)+.004,.016)*windowMix;
    base=mix(base*(1.+grain*.89-.138*seam(uv.y,.009)),glass,pane);
    base*=1.-.398*border;
    base+=seam(p.y-(.541-radius.y-.033),.014)*opening.x*windowMix*.104;
    if(balcony){
      float rail=max(seam(uv.y-.354,.021),seam(uv.x*25.,.069)*step(p.y,.35));
      base=mix(base,vTint*.69,rail*pane*windowMix);
    }
    gloss=pane*(.039+.066*(1.-abs(dot(N,V))));
  } else if(type==43.) {
    vec2 p=uv*vec2(5.99,5.93);
    float joint=max(seam(p.x,.032),seam(p.y,.032));
    float band=max(seam(uv.x*.222,.071),seam(uv.y*.222,.071));
    float fine=1.-smoothstep(.31,.96,max(fwidth(p.x),fwidth(p.y)));
    base=mix(base,vec3(.73,.54,.46),band*.41);
    base*=.957+grain+.101*(hash(floor(p))-.5)*fine-.38*joint;
  } else if(type==72.||type==77.) {
    // Long granite slabs. Dirt follows the joints, with stronger
    // weathering at the intersections of the drainage channels.
    vec2 p=uv*(type==77. ? vec2(1./.313,1./1.028):vec2(1./.6,1./.9));
    vec2 footprint=fwidth(p);
    if(type==77.)p.y+=mod(floor(p.x),2.)*.5;
    float cell=hash(floor(p));
    vec2 dist=abs(fract(p+.5)-.5);
    float gap=max(coverageAt(p.x,.013,footprint.x),coverageAt(p.y,type==77. ? .005 : .011,footprint.y));
    float rim=1.-smoothstep(.015,.13,min(dist.x,dist.y));
    float fine=1.-smoothstep(.142,.437,pixel);
    float water=mineral(P,.418);
    float damp=clamp(.62+water+.611*mineral(P,2.15),.09,1.);
    base*=.964+grain+water*.142-.25*gap+fine*(.134*(cell-.5)-.198*damp*rim);
    gloss=.018*sky*damp;
    base=mix(base,vec3(.888,.919,.942),step(2.5,uSeason)*.27);
  } else if(type==70.) {
    // Flat concrete roofs. One UV square is an expansion bay. The
    // light residue encroaches on the slab from the sealed joints.
    vec2 cell=abs(fract(uv+.5)-.5);
    float gap=min(cell.x,cell.y);
    float joint=max(seam(uv.x,.005),seam(uv.y,.005));
    float edge=1.-smoothstep(.006,.038,gap);
    float wet=mineral(P,.256);
    float bloom=mineral(P,.927)+.62*mineral(P,2.36)+.225*edge;
    float stain=smoothstep(.199,.521,bloom)*(1.-smoothstep(.193,.544,pixel));
    float fade=1.-smoothstep(.381,1.49,pixel);
    float panel=stoneSamples(floor(uv)).x;
    base*=.981+.46*grain+fade*(.193*wet+.086*(panel-.5)+.089*edge)+.192*stain-.242*joint;
    base=mix(base,vec3(.86,.9,.92),step(2.5,uSeason)*.47);
  } else if(type==42.) {
    // Staggered roofing rolls follow the long axis of the actual building.
    vec2 p=uv*vec2(.216,.962);
    p.x+=mod(floor(p.y),2.)*.5;
    float joint=max(seam(p.x,.005),seam(p.y,.021));
    float strip=hash(floor(p));
    base*=.974+grain*.84+.123*(strip-.5)-.235*joint;
    base=mix(base,vec3(.86,.9,.92),step(2.5,uSeason)*.47);
  } else if(type==41.) {
    float fan=length((uv-vec2(.39,.5))*vec2(1.36,1.));
    float width=min(fwidth(fan)*.5+.006,.24);
    float shade=1.-smoothstep(.424-width,.424+width,fan);
    base*=1.+grain-.58*shade*(1.-seam(uv.y*13.,.104));
  } else if(type==12.) {
    base*=.86+noiseAt(vec2((P.x-P.z)*.49,P.y*.039))*.29;
    if(vTint.g>.55&&vTint.g<.81){
      float bark=mineral(P*vec3(1.,.69,1.),5.19);
      float fade=1.-smoothstep(.035,.162,pixel);
      base*=1.+fade*(.171*smoothstep(.024,.094,bark)-.219*(1.-smoothstep(-.111,-.087,bark)));
    }
  } else if(type==11.) {
    base*=.92+.11*seam(uv.x,.17);
  } else if((type>=13. && type<=15.)||type==68.) {
    float blossom=type==14.?1.:0.;
    if(type==68.) {
      // Summer trumpets hang from the outside of the curved trellis.
      if(uSeason<.5||uSeason>1.5)base=season(vec3(.292,.398,.164)*(.46+.61*base.r),0.);
    } else if(type!=15.) base=season(base,blossom);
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
  if(clearPane>0.&&abs(N.y)<.08&&distanceToCamera<34.&&!uMirrorPass){
    vec3 ray=reflect(-V,N);
    float tone=treeReflection(P,ray,pixel);
    float light=smoothstep(-.037,.38,ray.y);
    float f=clearPane*(1.-smoothstep(15.,34.,distanceToCamera))*(1.-.84*uDusk);
    color=mix(color,vec3(.792-.075*light,.882-.035*light,.949),light*f*.263);
    vec3 leaf=vec3(uSeason>1.5&&uSeason<2.5?.435:.2,.302,.216);
    color=mix(color,tone>0.?leaf:vec3(.125,.141,.145),f*min(1.,abs(tone)*1.41)*(.495+.186*light));
  }
  if(uContactUV.x>0.&&!uMirrorPass&&type!=6.&&type!=22.&&(type<12.||type>15.)&&type!=68.){
    vec2 p=gl_FragCoord.xy*uContactUV.xy;
    vec2 d=uContactUV.zw,e=vec2(-d.x,d.y);
    // Four bilinear lookups give a 3x3 tent at native resolution.
    float ao=(texture2D(uContact,p+d).r+texture2D(uContact,p-d).r
             +texture2D(uContact,p+e).r+texture2D(uContact,p-e).r)*.25;
    color*=1.-ao*(.731-.293*diffuse);
  }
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
