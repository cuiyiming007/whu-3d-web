precision highp float;
precision highp int;
uniform highp sampler2D uFront;
uniform vec2 uClip;
uniform float uPixel;

float inverseDepth(ivec2 p){
  return mix(uClip.x,uClip.y,texelFetch(uFront,p,0).r);
}

// Opposite samples on an unbroken plane have cancelling reciprocal
// depth slopes. Fade occluders with their separation in camera metres.
float slopeAt(float a,float b,float step2) {
  float v=b-a;
  float s=v*inversesqrt(v*v+step2);
  float t=max(v,0.)*1.47/(a*b);
  return s/(1.+t*t);
}
float opposed(ivec2 p,ivec2 delta,float a,float step2) {
  ivec2 d=abs(delta);
  if(any(lessThan(p,d))||any(greaterThanEqual(p+d,textureSize(uFront,0))))return 0.;
  return max(0.,slopeAt(a,inverseDepth(p+delta),step2)
        +slopeAt(a,inverseDepth(p-delta),step2)-.033);
}

void main() {
  ivec2 p=ivec2(gl_FragCoord.xy);
  float a=inverseDepth(p);
  float metres=uPixel/a;
  if(metres>=.24){gl_FragColor=vec4(0.);return;}
  float radius=clamp(.351/metres,4.5,37.);
  int phase=(p.x&1)+2*(p.y&1);
  float k=a*uPixel;
  float sum=0.;
  const vec2 dirs[4]=vec2[4](vec2(1.,0.),vec2(.92388,.382683),vec2(.707107),vec2(.382683,.92388));
  // The four interleaved patterns match software/raster.ts.
  for(int i=0;i<4;i++){
    int j=(phase+3*i)&3;
    float t=float(4*i+((3*phase+i)&3))/16.;
    ivec2 d=ivec2(round(dirs[j]*(1.7+radius*t*t)));
    float step2=float(d.x*d.x+d.y*d.y)*k*k;
    sum+=opposed(p,d,a,step2)+opposed(p,ivec2(d.y,-d.x),a,step2);
  }
  float ao=min(.74,sum*.125)*(1.-smoothstep(.07,.24,metres));
  gl_FragColor=vec4(ao,0.,0.,1.);
}
