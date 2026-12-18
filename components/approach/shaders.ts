// Orthographic projection after Anatomy kit/iso-kit.ts. Both views operate
// on exactly the same deformed positions, including during assembly.
export const vertex = `#version 300 es
precision highp float;
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 edges;
layout(location = 3) in float pigment;
layout(location = 4) in float weight;
uniform vec4 camera;
uniform float sunRadius;
uniform vec4 view;
uniform vec3 focus;
uniform vec4 walk;
uniform vec3 offset;
uniform vec3 stretch;
uniform bool shadow;
uniform vec4 actor;
out vec3 surface;
out vec3 lightCoord;
out vec3 bary;
flat out vec3 N;
flat out float color;
flat out float stroke;
void main() {
  vec3 p = position * stretch + offset;
  if(actor.y>0. || actor.z!=0.) {
    // The planted foot cancels forward travel for half a stride. Opposite
    // arms counter-rotate and the free foot clears the ground on its return.
    vec2 axis=vec2(cos(walk.z),sin(walk.z));
    float side=step(0.,dot(position.xy-walk.xy,vec2(-axis.y,axis.x)));
    float phase=fract(walk.w/1.16+side*.5+.08);
    float z=position.z-actor.x;
    float swing=phase<.5?.29-1.16*phase:-.29+.58*smoothstep(.5,1.,phase);
    float lift=.126*max(0.,-sin(phase*6.283185));
    float leg=1.-smoothstep(.09,.903,z);
    float arm=smoothstep(.146,.19,abs(dot(position.xy-walk.xy,vec2(-axis.y,axis.x))))*
      smoothstep(.78,.89,z)*(1.-smoothstep(.93,1.37,z));
    float lean = actor.z * (smoothstep(.54,1.74,z)+.46*arm);
    p.xy+=axis*(actor.y*(leg*(swing+.85*lift)-arm*swing*.73)+lean);
    p.z+=actor.y*(leg*lift+.022*(1.-leg)*sin(phase*12.56637))+.56*actor.z*arm;
  }
  surface = p;
  N = normalize(normal / max(stretch, vec3(.001)));
  color = pigment;
  stroke = weight;
  bary = edges;
  vec3 local = p - vec3(12., 10., 0.);
  vec3 sun = vec3((local.xy - vec2(-.56, .34) * p.z) / sunRadius, -p.z/34.);
  lightCoord = sun*.5 + .5;
  if(shadow) {
    gl_Position = vec4(sun, 1.);
  } else {
    vec3 v = local - vec3(focus.z, view.z, view.w);
    float depth = dot(v.xy, camera.yx);
    vec2 uv = vec2(dot(v.xy, camera.xy * vec2(1.,-1.)), v.z*camera.w - depth*camera.z);
    gl_Position = vec4(uv*view.xy+focus.xy, -(depth*camera.w+v.z*camera.z)/60., 1.);
  }
}`;

export const fragment = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 surface;
in vec3 lightCoord;
in vec3 bary;
flat in vec3 N;
flat in float color;
flat in float stroke;
uniform float fade;
uniform float ratio;
uniform float p;
uniform float floorEdge;
uniform float upperEdge;
uniform float tint;
uniform int layer;
uniform vec4 marker;
uniform float emphasis;
uniform vec4 roomBox;
uniform float zoom;
uniform bool shadow;
uniform vec4 actor;
uniform sampler2DShadow depthMap;
out vec4 outColor;
const vec3 ink = vec3(.104,.114,.123);
const vec3 signal = vec3(.98,.27,.105);

float cell(vec2 x) {
  vec2 a = mod(floor(x),2.);
  return a.x*2. + a.y*3. - 4.*a.x*a.y;
}
float screen(vec2 x) {
  return (cell(x)*16. + cell(x*.5)*4. + cell(x*.25)+.5)/64.;
}

vec3 rgb(float c) {
  return vec3(floor(c/65536.),mod(floor(c/256.),256.),mod(c,256.))/255.;
}

void main() {
  vec3 grad = max(fwidth(bary), vec3(.00001));
  vec3 w = bary / grad;
  float edge = min(w.x,min(w.y,w.z));
  float outline = stroke>0.? 1.-smoothstep(-.163, stroke*ratio+.32, edge):0.;
  float dotScreen = screen(gl_FragCoord.xy);
  // The whole silhouette arrives together, including its cast shadow.
  if(actor.w < dotScreen) discard;
  // Cut through the volume in model space. Only the leading edge is screened.
  float section = clamp((surface.z + .116*surface.x + .075*surface.y)/15.,0.,1.);
  float revealLine = 1.021*fade - .006 - .996*section;
  if(fade<1. && revealLine<dotScreen*.011) discard;
  // The drawing dissolves from the outer pavement to the original site.
  // Its four neighbouring crossings end at exactly the edges of the shop plan.
  float recede = 0.;
  if(layer == 1) {
    vec2 q = abs((surface.xy - vec2(13.,10.5))/vec2(16.,13.5));
    float streetDistance = max(q.x,q.y)+max(0.,surface.z)*.023;
    float viewEdge = mix(4.56,.62,smoothstep(.123,.909,p));
    recede = smoothstep(.08,.48,p)*smoothstep(viewEdge-1.13,viewEdge+.33,streetDistance);
    if(recede>.9999 || (shadow && recede>.49))discard;
  }
  if(zoom>0.) {
    vec2 wall = abs(surface.xy - roomBox.xy)-roomBox.zw;
    float cut = max(wall.x,wall.y);
    if(cut>0.) discard;
    if(p>1.1 && surface.z<4.364 && dotScreen<smoothstep(0.,.18,zoom))discard;
  }
  if(layer==2 && floorEdge > -3.31) {
    // The first floor grows from the pavement edge towards the back wall.
    float d = surface.y-floorEdge-.31*surface.z;
    if(d<0.)discard;
  }
  if(layer == 3 && p<1.165) {
    // Take the next horizontal section in from the landing on the right.
    float d = surface.x - .29*(surface.y-7.) - .56*max(0.,surface.z-4.61) - upperEdge;
    if (d < 0.) discard;
  }
  if(shadow) { outColor = vec4(1.); return; }
  vec3 light = normalize(vec3(-.56,.34,1.));
  vec3 n = gl_FrontFacing?-N:N;
  float facing = dot(n,light);
  vec3 coord = lightCoord - vec3(0., 0., .00065+.0016*(1.-abs(facing)));
  float sun = texture(depthMap, coord);
  float shade = (.826+facing*.09+max(0.,facing)*.14)*mix(.71,1.,sun);

  vec3 base = rgb(abs(color));
  float lightUp = smoothstep(2.13,2.82,p);
  vec2 uv = surface.xy;
  if(color == -1. || color == -4.) {
    vec2 stone = min(fract(uv),1.-fract(uv));
    float line = (1.-smoothstep(0.,.033,min(stone.x,stone.y))) * smoothstep(.02,.64,p);
    base = vec3(.96,.953,.926)-line*.11;
  } else if(color == -5.) {
    base = vec3(.895,.875,.813)+(dotScreen-.5)*.047;
  } else if(color == -2.) {
    float storey = step(4.45, surface.z);
    float axis = abs(n.x)>.5 ? uv.y : uv.x;
    float z = surface.z - mix(.21,4.61,storey);
    float bay = fract((axis-.88)/4.4);
    float reveal = smoothstep(.0,.39, p-2.05-.26*bay-.13*storey);
    float shutter = (1.-smoothstep(3.55*reveal-.07,3.55*reveal+.07,z));
    float pattern = abs(fract((axis-.88)/2.2)-.5);
    float depth = smoothstep(.0,.87,min(bay,1.-bay)*6.);
    float reflectance = smoothstep(.438,.47,abs(fract(axis*.152+surface.z*.196)-.5))*.054;
    vec3 glass = vec3(.222,.234,.232)+reflectance+.096*depth+.018*sin(27.*z);
    float glow = exp(-2.18*length(vec2(pattern*2.76,z-2.36)));
    float lamp = 1.-smoothstep(.072,.116,length(vec2(pattern*1.72,z-2.343)));
    float cable = step(.487, .5-pattern)*step(2.361,z);
    float shelf = smoothstep(.168,.203,pattern)*step(.032,abs(fract(z/.362)-.5))*step(z,1.76);
    float tops = smoothstep(.872,.98,z)*(1.-smoothstep(.99,1.081,z));
    vec3 room = mix(vec3(.222,.213,.197),vec3(.888,.73,.59),.61*depth+glow);
    room -= .162*shelf+.32*cable;
    room += .063*step(.1,fract(axis*4.712))+.066*tops;
    room = mix(room,vec3(1.,.94,.76),lamp);
    float lit = mix(shutter*reveal,.42*lightUp,step(3.62,z));
    base = mix(glass,room + reflectance,lit);
    shade = mix(shade,1.,lit);
  } else if(color == -3.) {
    base = mix(vec3(.901,.89,.85),signal,tint);
    if (zoom>0.) {
      // Narrow oak strips and staggered joints emerge on close inspection.
      vec2 board=vec2(uv.x*4.6,uv.y*.491+.32*floor(uv.x*4.6));
      vec2 seam=min(fract(board),1.-fract(board))/max(fwidth(board),vec2(.0001));
      float joint=1.-smoothstep(.0,.91,min(seam.x,seam.y));
      float grain=sin(331.*uv.x+.48*sin(13.*uv.y));
      vec3 oak=vec3(.929,.825,.676) - .084*joint + .019*sin(floor(board.x)*3.81)+.009*grain;
      base=mix(base,oak,smoothstep(.18,.87,zoom)*.87);
    }

  }
  if(color>0. && color!=16731428.)base = mix(base,vec3(dot(base,vec3(.28,.55,.17)))*vec3(1.012,1.009,.991),tint < -1. ? .15 : tint < 0. ? .5 : .83);
  // A wash of vermilion travels over the selected geometry from its leader.
  // Keep its lighting, seams and cast shadows intact.
  float selected=emphasis*(1.-smoothstep(.0,.62,zoom));
  if (selected > 0.) {
    float radius = length(surface - marker.xyz) / marker.w;
    float wash = smoothstep(radius, radius + .31, 1.32 * selected);
    vec3 pigment = signal * (.74 + .44 * base.r);
    if (color == -3.) pigment = signal * .96;
    base = mix(base, pigment, wash * .82);
    shade = mix(shade, 1., .27*wash);
  } else if (selected < 0.) {
    float grey = dot(base, vec3(.28,.55,.17));
    base = mix(base, vec3(.12)+grey*.91, -.73 * selected);
  }
  vec3 col = mix(base * shade,ink,outline*.8);
  outColor=vec4(col,1.)*(1.-recede);
}`;
