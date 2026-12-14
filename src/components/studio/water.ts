import * as T from "three";

// Typeset once. Each frame bends the actual mesh, without re-painting text.
function printCode() {
  const surface = document.createElement("canvas");
  surface.width = 1536;
  surface.height = 1152;
  const c = surface.getContext("2d")!;
  const source = [
    "const chat = await readTranscript(id);",
    "function inspect(reply) {",
    "  return reply.metadata?.model_slug;",
    "}",
    "const groups = groupByDate(chats);",
    "for (const turn of chat.messages) {",
    "  if (turn.role === 'assistant') {",
    "    render(turn.content);",
    "  }",
    "}",
    "const theme = { layout: 'folio' };",
    "export function toMarkdown(chat) {",
    "  return chat.messages.map(format);",
    "}",
    "const view = renderPdf(chats, theme);",
    "await chrome.storage.local.get(keys);",
    "if (windowSize && usage) {",
    "  meter.value = usage / windowSize;",
    "}",
    "const model = inspect(lastMessage);",
    "camera.position.set(x, y, depth);",
    "renderer.render(scene, camera);",
    "const selected = new Set();",
    "const timestamp = new Date(time);",
  ];
  c.font = "500 26px 'Geist Mono Variable',monospace";
  c.fillStyle = "#fff";
  for (let column = 0; column < 2; column++) {
    for (let i = 0; i < 24; i++) {
      c.globalAlpha = 0.54 + 0.45 * Math.pow(Math.sin(i * 5 + column * 2), 2);
      c.fillText(
        source[(i + column * 13) % source.length],
        column * 768 + 14,
        34 + i * 48,
      );
    }
  }
  const texture = new T.CanvasTexture(surface);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

const vertex = `
uniform vec2 bounds, mouse, origin;
uniform float t, age, pressure;
varying vec2 coords, screen;
varying float light;
void main(){
 vec2 p=position.xy*bounds*1.45;
 vec2 point=p/bounds;
 float height=min(bounds.y,720.);
 float a=point.x*5.+point.y*2.4+t*.23;
 float b=point.x*9.-point.y*3.1-t*.18;
 p.y+=height*(sin(a)*.083+sin(b)*.047);
 p.x+=42.*cos(a*.9);
 vec2 v=p-mouse;
 float lift=pressure*exp(-dot(v,v)/17000.);
 vec2 u=p-origin;
 float radius=length(u);
 float ripple=exp(-pow(abs(radius-age*290.)/68.,2.))*max(0.,1.-age*.49);
 float z=height*(.13*cos(a)+.055*cos(b))+lift*84.+ripple*58.;
 p+=v*lift*.45+u/(radius+1.)*ripple*28.;
 vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,z,1.);
 gl_Position=clip;
 screen=clip.xy/clip.w;
 coords=uv;
 light=.2+.15*cos(a)+.08*cos(b)+.85*lift+.75*ripple;
}`;

const fragment = `
uniform sampler2D ink;
uniform vec2 bounds;
uniform float t;
varying vec2 coords, screen;
varying float light;
void main(){
 vec2 sampleAt=coords*bounds*1.45/vec2(705.,530.)+vec2(.008*t,0.);
 float letter=texture2D(ink,sampleAt).a;
 float edge=smoothstep(.06,.98,length(vec2(screen.x,screen.y*.73-.11)));
 float contrast=clamp(light,.08,1.);
 vec3 blue=mix(vec3(.26,.51,.96),vec3(.65,.87,1.),contrast);
 gl_FragColor=vec4(blue,letter*contrast*(.1+.86*edge));
}`;

export function water(canvas: HTMLCanvasElement) {
  // The mesh covers the entire viewport. Its text is texture-filtered, so
  // multisampling the outer edges of its triangles adds no visible detail.
  const context = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: false,
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 1, 1, 5000);
  const compact = canvas.clientWidth < 760;
  const paper = new T.PlaneGeometry(1, 1, compact ? 72 : 154, compact ? 72 : 92);
  const ink = printCode();
  const uniforms = {
    ink: { value: ink },
    bounds: { value: new T.Vector2() },
    mouse: { value: new T.Vector2() },
    origin: { value: new T.Vector2() },
    t: { value: 0 },
    age: { value: 10 },
    pressure: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
  });
  material.forceSinglePass = true;
  const mesh = new T.Mesh(paper, material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const root = canvas.parentElement!;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    last = 0,
    visible = false,
    pressure = 0,
    dirty = true;
  const target = new T.Vector2();
  function request() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(paint);
  }
  function paint(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const delta = Math.min(0.1, (now - last) / 1000);
    if (delta < 0.031 && !dirty) {
      request();
      return;
    }
    last = now;
    dirty = false;
    if (!still.matches) uniforms.t.value += delta;
    const ease = still.matches ? 1 : 1 - Math.exp(-delta * 7);
    uniforms.pressure.value += (pressure - uniforms.pressure.value) * ease;
    uniforms.mouse.value.lerp(target, ease);
    uniforms.age.value += delta;
    renderer.render(scene, camera);
    if (!still.matches) request();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(
      Math.min(1.5, devicePixelRatio, Math.sqrt(1900000 / (w * h))),
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = h / (2 * Math.tan((Math.PI * 42) / 360));
    camera.updateProjectionMatrix();
    uniforms.bounds.value.set(w, h);
    dirty = true;
    request();
  }
  function point(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    target.set(
      e.clientX - rect.left - rect.width / 2,
      rect.height / 2 - e.clientY + rect.top,
    );
    pressure = 1;
    request();
  }
  function drop(e: PointerEvent) {
    point(e);
    if (!still.matches) {
      uniforms.origin.value.copy(target);
      uniforms.age.value = 0;
    }
  }
  function leave() {
    pressure = 0;
    request();
  }
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  observer.observe(canvas);
  root.addEventListener("pointermove", point);
  root.addEventListener("pointerdown", drop);
  root.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", request);
  still.addEventListener("change", request);
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    observer.disconnect();
    root.removeEventListener("pointermove", point);
    root.removeEventListener("pointerdown", drop);
    root.removeEventListener("pointerleave", leave);
    still.removeEventListener("change", request);
    document.removeEventListener("visibilitychange", request);
    ink.dispose();
    paper.dispose();
    material.dispose();
    renderer.dispose();
  };
}
