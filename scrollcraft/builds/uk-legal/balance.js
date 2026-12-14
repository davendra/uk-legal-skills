import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One compact studio reflected in every turned and chased surface.
function studio() {
  const c=document.createElement('canvas')
  c.width=1024;c.height=512
  const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,512)
  ;['#fbfaff','#bad4ef','#fefeff','#172538','#392719','#f6d5a8','#2a3649'].forEach((v,i)=>g.addColorStop([0,.24,.44,.49,.58,.81,1][i],v))
  ctx.fillStyle=g;ctx.fillRect(0,0,1024,512)
  for(const x of [10,250,475,670,860]){
    ctx.fillStyle='#0a121f';ctx.fillRect(x,104,56,290)
    ctx.fillStyle='white';ctx.fillRect(x+59,60,45,330)
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping
  return map
}
function start(canvas,renderer){
  const scene=new T.Scene(), cam=new T.OrthographicCamera(-4,4,4,-4,.1,80)
  cam.position.set(0,2,16);cam.lookAt(0,0,0)
  scene.environment=studio()
  scene.environmentIntensity=1.35
  const light=(x,y,z,p,color)=>{
    const l=new T.DirectionalLight(color,p);l.position.set(x,y,z);scene.add(l)
  }
  light(-4,6,3,2.35,0xfff3e2);light(4,3,-4,3,0xfff8e5);light(2,-1,4,.65,0xe1f0ff)
  const material=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
  const gold=material(0xe8a747,.91,.235), rim=material(0xffd681,.88,.17), navy=material(0x082347,.42,.22), aged=material(0x85501b,.8,.26)
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
  }
  const root=group(scene),stand=group(root),beam=group(root,0,1.51,.13)
  function part(parent,geo,mat,x=0,y=0,z=0){
    const mesh=new T.Mesh(geo,mat);parent.add(mesh);mesh.position.set(x,y,z);return mesh
  }
  function turn(parent,mat,points){
    return part(parent,new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),96),mat)
  }
  function ring(parent,r,y,t=.024,mat=rim){
    const m=part(parent,new T.TorusGeometry(r,t,10,80),mat,0,y);m.rotation.x=Math.PI/2;return m
  }
  function ball(parent,x,y,z,r,mat=gold){
    return part(parent,new T.SphereGeometry(r,28,18),mat,x,y,z)
  }
  function line(parent,points,r,mat){
    const path=new T.CatmullRomCurve3(points.map(([x,y,z=0])=>new T.Vector3(x,y,z)))
    return part(parent,new T.TubeGeometry(path,42,r,10,false),mat)
  }
  // Foot, fluted column and finial
  turn(stand,navy,[[0,-2.54],[1.04,-2.54],[1.09,-2.48],[1.08,-2.36],[1,-2.31],[.95,-2.27],[.94,-2.2],[.83,-2.17],[.75,-2.05],[.4,-1.92],[0,-1.9]])
  for(const [r,y,t] of [[1.08,-2.5,.036],[1.06,-2.34,.024],[.965,-2.26,.048],[.88,-2.18,.024],[.77,-2.09,.018],[.5,-1.95,.025]]) ring(stand,r,y,t)
  turn(stand,gold,[[0,-2.04],[.73,-2.04],[.62,-1.99],[.43,-1.94],[.41,-1.882],[.36,-1.86],[.29,-1.7],[.25,-1.58],[.28,-1.51],[.24,-1.47],[.18,-1.44],[.14,.93],[.24,1.14],[.2,1.2],[.15,1.38],[.15,1.85],[.09,2.09],[0,2.11]])
  turn(stand,navy,[[.215,-1.44],[.174,.92]])
  for(let i=0;i<16;i++){
    const rib=group(stand);rib.rotation.y=i*Math.PI/8
    const m=part(rib,new T.CylinderGeometry(.012,.018,2.36,8),gold,0,-.26,.192)
    m.rotation.x=-.017
  }
  for(const [r,y,t] of [[.4,-1.9,.04],[.29,-1.7,.022],[.28,-1.51,.042],[.24,-1.43,.028],[.209,-1.35,.018],[.185,.86,.02],[.196,.95,.036],[.24,1.13,.045],[.19,1.22,.026],[.16,1.84,.044],[.125,1.95,.026]]) ring(stand,r,y,t)
  ball(stand,0,2.14,0,.166,rim)
  turn(stand,gold,[[0,2.25],[.1,2.25],[.12,2.35],[.07,2.43],[0,2.68]])
  // Openwork curved arms
  for(const sign of [-1,1]){
    const arm=group(beam);arm.rotation.y=sign<0?Math.PI:0
    const path=new T.Shape()
    path.moveTo(0,.22);path.bezierCurveTo(.68,.25,1.42,-.41,2.24,-.07)
    path.lineTo(2.23,-.22);path.bezierCurveTo(1.35,-.62,.6,.01,0,-.15);path.closePath()
    part(arm,new T.ExtrudeGeometry(path,{depth:.105,bevelSegments:4,bevelSize:.026,bevelThickness:.025,curveSegments:48}),gold,0,0,-.0525)
    line(arm,[[.12,-.12],[.52,-.245],[1.35,-.41],[1.85,-.36],[2.24,-.17]],.039,rim)
    line(arm,[[.4,.12],[.83,.045],[1.48,-.115],[1.94,-.115],[2.24,-.07]],.023,rim)
    for(const z of [-.08,.08])line(arm,[[.22,.035],[.55,-.015],[1.46,-.21],[1.9,-.204],[2.2,-.135]].map(([x,y])=>[x,y,z]),.015,aged)
    ball(arm,2.23,-.15,0,.11)
    ball(arm,2.35,-.15,0,.053,rim)
    part(arm,new T.TorusGeometry(.103,.027,10,32),gold,2.23,-.293,0)
  }
  ball(beam,0,0,0,.325,gold).scale.z=.65
  ball(beam,0,0,.16,.238,navy).scale.z=.37
  part(beam,new T.TorusGeometry(.238,.025,12,64),rim,0,0,.18)
  ball(beam,0,0,.26,.102,rim).scale.z=.58
  for(let i=0;i<24;i++)ball(beam,.277*Math.sin(i*Math.PI/12),.277*Math.cos(i*Math.PI/12),.12,.019,rim)
  const pans=[]
  for(const sign of [-1,1]){
    const pan=group(beam,sign*2.23,-.4,0);pans.push(pan)
    turn(pan,gold,[[0,-2.61],[.23,-2.6],[.47,-2.53],[.72,-2.42],[.9,-2.29],[.955,-2.2],[.94,-2.16],[.8,-2.23],[.55,-2.32],[.25,-2.365],[0,-2.37]])
    turn(pan,navy,[[.69,-2.44],[.81,-2.37],[.915,-2.29],[.94,-2.23]])
    ring(pan,.95,-2.18,.035);ring(pan,.917,-2.284,.018);ring(pan,.7,-2.44,.016)
    ring(pan,.21,-2.608,.03);ball(pan,0,-2.65,0,.083)
    for(let j=0;j<3;j++){
      const a=j*2*Math.PI/3+.35
      const end=new T.Vector3(.93*Math.cos(a),-2.17,.93*Math.sin(a))
      ball(pan,end.x,end.y,end.z,.052,rim)
      const axis=end.clone().normalize()
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis)
      for(let i=0;i<34;i++){
        const link=part(pan,new T.TorusGeometry(.027,.0098,6,14),gold)
        link.position.copy(end).multiplyScalar((i+.5)/34)
        link.scale.y=1.88;link.quaternion.copy(q);link.rotateY(i%2?1.96:.39)
      }
    }
  }
  // Batch the rigid pieces so that each metal needs only one draw per assembly.
  for(const assembly of [stand,beam,...pans]){
    assembly.updateWorldMatrix(true,true)
    const inv=assembly.matrixWorld.clone().invert()
    for(const mat of [gold,rim,navy,aged]){
      const parts=[]
      assembly.traverse(m=>{
        if(m.material===mat && !(assembly===beam&&pans.includes(m.parent)))parts.push(m)
      })
      if(!parts.length)continue
      const meshes=parts.map(m=>{
        const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry
        geo.applyMatrix4(inv.clone().multiply(m.matrixWorld));m.removeFromParent()
        return geo
      })
      part(assembly,mergeGeometries(meshes),mat)
    }
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let mx=0,my=0,x=0,y=0,frame=0,visible=true
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5})
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    const half=Math.max(2.91,3.46*h/w)
    cam.top=half;cam.bottom=-half;cam.left=-half*w/h;cam.right=-cam.left;cam.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio+0.35,2))
    renderer.setSize(w,h,false);draw()
  }
  function draw(t=0){
    cancelAnimationFrame(frame)
    const still=reduce.matches
    const p=still?0:Math.min(scrollY/innerHeight,1)
    x+=(mx-x)*.065;y+=(my-y)*.065
    root.rotation.y=-.33+(still?0:x*.41+Math.sin(t*.00047)*.05+p*.85)
    root.rotation.x=.02+(still?0:y*.14)
    beam.rotation.z=.096+(still?0:Math.sin(t*.001)*.027-.35*Math.sin(p*3.7)-.14*x)
    for(const pan of pans)pan.rotation.z=-beam.rotation.z
    renderer.render(scene,cam)
    if(visible&&!still)frame=requestAnimationFrame(draw)
  }
  new ResizeObserver(size).observe(canvas)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;draw()}).observe(canvas)
  reduce.addEventListener('change',()=>draw())
  size();canvas.classList.add('ready')
  canvas.addEventListener('webglcontextlost',()=>{visible=false;canvas.classList.remove('ready')})
}
const canvas=document.querySelector('#balance')
const opts={alpha:true,antialias:true,powerPreference:'low-power'}
const context=canvas.getContext('webgl2',opts)
if(context) start(canvas,new T.WebGLRenderer({...opts,canvas,context}))
