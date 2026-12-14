import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type Pose = { x: number; y: number; size: number; yaw: number; pitch: number; roll: number; open: number; dive: number };

export function buildTile(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha:true, antialias:true });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({canvas, context:gl, alpha:true, antialias:true});
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(35,1,.02,45);
  const studio = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio,.03);
  pmrem.dispose();
  studio.dispose();
  scene.environment = env.texture;
  scene.environmentRotation.set(.65,1.2,.25);
  const group = new T.Group();
  scene.add(group);
  const silver = new T.MeshStandardMaterial({color:0xc3cde4,metalness:1,roughness:.16});
  const ink = new T.MeshStandardMaterial({color:0x080c16,metalness:.6,roughness:.23,envMapIntensity:.34});
  const face = new T.MeshStandardMaterial({color:0x08090d,metalness:.38,roughness:.32,envMapIntensity:.15});
  const ceramic = new T.MeshStandardMaterial({color:0xfcfcff,metalness:.25,roughness:.21});
  const blue = new T.MeshStandardMaterial({color:0x2359ff,metalness:.72,roughness:.22,emissive:0x041771});
  function light(x:number,y:number,z:number,color:number,power:number) {
    const lamp=new T.DirectionalLight(color,power);
    lamp.position.set(x,y,z);
    scene.add(lamp);
  }
  light(-3,5,4,0xffffff,2.3);
  light(3,-2,1,0x649dff,3);
  light(-3,2,-3,0x88b1ff,4);
  function plate(size:number,thickness:number,radius:number,material:T.Material,z:number) {
    const geom = new RoundedBoxGeometry(size,size,thickness,7,radius);
    const part = new T.Mesh(geom,material);
    part.position.z = z;
    group.add(part);
    return part;
  }
  // Keep a large corner radius independent of the thin, milled edge.
  function slab(size:number,depth:number,r:number,mat:T.Material,z:number,bevel:number) {
    const s = new T.Shape(), a=size/2;
    s.moveTo(-a+r,-a); s.lineTo(a-r,-a); s.absarc(a-r,-a+r,r,-Math.PI/2,0,false);
    s.lineTo(a,a-r); s.absarc(a-r,a-r,r,0,Math.PI/2,false);
    s.lineTo(-a+r,a); s.absarc(-a+r,a-r,r,Math.PI/2,Math.PI,false);
    s.lineTo(-a,-a+r); s.absarc(-a+r,-a+r,r,Math.PI,Math.PI*1.5,false);
    const part = new T.Mesh(new T.ExtrudeGeometry(s,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:6,curveSegments:20}),mat);
    part.position.z=z;
    group.add(part);
    return part;
  }
  const back=slab(1.9,.11,.272,ink,-.18,.045);
  const line=slab(1.95,.012,.29,blue,-.03,.013);
  const frame=slab(1.94,.07,.29,silver,.001,.03);
  slab(1.91,.042,.273,face,.09,.029);
  const glyph=[-1,1].map(sign=>{
    const s = new T.Shape();
    const path=[[-.66,.65],[-.124,.65],[-.124,.28],[-.31,.28],[-.31,-.28],[-.124,-.28],[-.124,-.65],[-.66,-.65]];
    path.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)); s.closePath();
    const part=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.04,bevelSegments:5,bevelSize:.009,bevelThickness:.009}),ceramic);
    part.rotation.z=sign===1?Math.PI:0;
    group.add(part);
    return part;
  });
  const core=plate(.215,.07,.02,ceramic,.19);
  core.scale.y=2.25;
  let w=0,h=0;
  function draw(p:Pose,width:number,height:number) {
    if(width!==w||height!==h){
      w=width; h=height;
      renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(3700000/(w*h))));
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
    }
    const distance = h / (Math.tan(camera.fov*Math.PI/360) * p.size);
    camera.position.z=distance*(1-p.dive)+.29*p.dive;
    // Shift the optical centre instead of skewing the model on wide screens.
    camera.setViewOffset(w,h,w/2-p.x,h/2-p.y,w,h);
    group.rotation.set(p.pitch,p.yaw,p.roll,"YXZ");
    back.position.z=-.18-p.open*.84;
    line.position.z=-.03-p.open*.49;
    frame.position.z=.001-p.open*.24;
    glyph.forEach((mesh,i)=>{
      mesh.position.set((i?1:-1)*(.22*p.open+.95*p.dive),0,.164+.47*p.open);
    });
    core.position.set(0,p.dive*1.7,.19+.75*p.open);
    core.material=p.open>.1?blue:ceramic;
    renderer.render(scene,camera);
  }
  return { draw, dispose(){
    group.children.forEach(child=>(child as T.Mesh).geometry.dispose());
    [ink,silver,blue,face,ceramic].forEach(m=>m.dispose());
    env.dispose(); renderer.dispose();
  }};
}
