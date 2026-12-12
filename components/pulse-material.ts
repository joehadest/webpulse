// A small analytical studio instead of a streamed HDR environment.
// Work in view space so the polished edges catch the softboxes as the camera moves.
export const vertexShader = /* glsl */ `
varying vec3 vNormal, vEye, vLocal, vAxis;
void main(){
  vec4 p = modelViewMatrix * vec4(position, 1.);
  vEye = -p.xyz;
  vNormal = normalMatrix * normal;
  vLocal = position;
  vAxis = normalMatrix * vec3(0.,0.,1.);
  gl_Position = projectionMatrix * p;
}`;

export const fragmentShader = /* glsl */ `
varying vec3 vNormal, vEye, vLocal, vAxis;
uniform float time, finish, lightShift;
float strip(float d, float w) {
  return exp(-d*d/(w*w));
}
float grain(vec2 p) {
  return fract(52.982 * fract(dot(p, vec2(.06711056,.00583715)))) - .5;
}
void main(){
  vec3 N=normalize(vNormal);
  vec3 V=normalize(vEye);
  vec3 R=reflect(-V,N);
  float edge=pow(1.-abs(dot(N,V)),3.);
  vec3 ice=vec3(.74,.9,1.);
  vec3 blue=mix(vec3(.015,.41,1.),vec3(.17,.13,1.),lightShift);
  vec3 cyan=mix(vec3(.035,.91,1.),vec3(.36,.69,1.),lightShift);
  float x=vLocal.x, y=vLocal.y;
  float sweep=.08*sin(time*.61);
  // Curved softbox reflections on brushed titanium.
  vec3 axis=normalize(vAxis);
  float u=x-.52*y+.16*x*x+sweep+.46*axis.x;
  float v=y-.23*x+.23*axis.y;
  float h=R.y+.26*R.x+.14*y;
  vec3 c=vec3(.045,.07,.115)+.1*ice*(R.y*.5+.5);
  c+=ice*(.8*strip(h-.65,.29)+.65*strip(h+.68,.075));
  c+=blue*(.8*strip(h+.32,.14)+.58*strip(R.x-.74,.1));
  c+=vec3(1.)*1.1*(strip(h-.82,.06)+strip(R.x+.92,.045));
  c+=cyan*(.63*edge+.7*strip(R.y+.94,.085));
  // Local cap coordinates keep the broad diagonal highlights stable on rotation.
  vec3 plate=vec3(.048,.079,.13)+ice*(.06+.8*strip(u+.62,.31)+.9*strip(u-.44,.155));
  plate+=blue*.24*strip(u-.85,.5)+ice*.5*strip(u+1.13,.055);
  plate+=ice*(.23*strip(v-.25,.26)+.35*strip(u+.86,.043)+.21*strip(u-.67,.013));
  plate*=1.-.49*strip(v+.14,.17);
  plate+=cyan*.4*strip(v+.62,.12);
  float faceMix=smoothstep(.956,.9998,abs(dot(N,axis)));
  if(finish<.5){
    c=mix(c,plate,faceMix);
    c+=ice*.016*grain(vec2(x*34.,y*1800.));
  }else if(finish<1.5){
    c=c*.19+blue*.11;
  }else if(finish<2.5){
    c=cyan+vec3(.38,.33,.25)+.25*sin(x*6.-time*2.);
  }else if(finish<3.5){
    c=c*.54+blue*.63+cyan*(.16+.47*edge+.44*strip(vLocal.z-.025,.008));
  }else{
    c=c*.75+blue*.18;
  }
  c+=.026*grain(gl_FragCoord.xy);
  gl_FragColor=vec4(c,1.);
}`;
