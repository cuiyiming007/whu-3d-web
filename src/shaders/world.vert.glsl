attribute vec3 tint;
attribute vec3 surface;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vTint;
varying vec3 vSurface;
void main() {
  vec4 p = vec4(position,1.);
  vec3 n = normal;
  vTint = tint;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
    n = normalize(mat3(instanceMatrix) * n);
    #ifdef USE_INSTANCING_COLOR
      if (surface.z != 12.) vTint *= instanceColor;
    #endif
  #endif
  vec4 world = modelMatrix * p;
  vWorld = world.xyz;
  vSurface = surface;
  vNormal = mat3(modelMatrix) * n;
  gl_Position = projectionMatrix * viewMatrix * world;
}
