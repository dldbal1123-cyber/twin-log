import * as THREE from 'three';
export const base={width:152,height:225,sheets:11,thickness:.28,diameter:16,count:21,pitch:9.525,inset:5,hole:2.5,wire:.7,pair:3.4};
export function valid(p){const t=p.sheets*p.thickness,R=(p.diameter+p.wire)/2,a=t/2+.65,c=p.inset-Math.sqrt(R*R-a*a);return R>a&&c< -p.wire&&p.hole>p.wire+.6&&p.pair>p.hole+.3&&p.pitch>p.pair+p.hole+.5&&(p.count-1)*p.pitch+p.pair+p.hole<p.height-10&&p.inset>p.hole/2+1&&R-Math.sqrt(R*R-a*a)<(p.hole-p.wire)/2-.12;}
export function ringInfo(p){const t=p.sheets*p.thickness,R=(p.diameter+p.wire)/2;return{t,R,c:p.inset-Math.sqrt(R*R-(t/2+.65)**2)};}
// A leaf travels around the wire through its punched holes. Its two resting
// positions form correctly ordered stacks on either side of the binding.
export function leafPose(p,i,turns){const {t,c}=ringInfo(p),f=THREE.MathUtils.clamp(turns-(p.sheets-1-i),0,1),u=f*f*(3-2*f),z0=(i+.5)*p.thickness,z1=(p.sheets-i-.5)*p.thickness,H=p.inset-c;
 const a=Math.atan2(z0-t/2,H),b=Math.PI-Math.atan2(z1-t/2,H),rho=THREE.MathUtils.lerp(Math.hypot(H,z0-t/2),Math.hypot(H,z1-t/2),u),angle=THREE.MathUtils.lerp(a,b,u);
 return{x:c+rho*Math.cos(angle),z:t/2+rho*Math.sin(angle),rotation:-Math.PI*u,progress:f};}
export function createBook(p){const group=new THREE.Group(),{t,R,c}=ringInfo(p),sheets=[];
 const shape=new THREE.Shape();shape.moveTo(0,-p.height/2);shape.lineTo(p.width,-p.height/2);shape.lineTo(p.width,p.height/2);shape.lineTo(0,p.height/2);shape.closePath();
 for(let j=0;j<p.count;j++)for(const d of [-1,1]){const y=-(p.count-1)*p.pitch/2+j*p.pitch+d*p.pair/2,hole=new THREE.Path();hole.absarc(p.inset,y,p.hole/2,0,Math.PI*2,true);shape.holes.push(hole);}
 const depth=p.thickness-.006,geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:12});geometry.translate(-p.inset,0,-depth/2);
 const face=new THREE.MeshStandardMaterial({color:0xfaf9f3,roughness:.94}),edge=new THREE.MeshStandardMaterial({color:0xd8dbcf,roughness:1});
 for(let i=0;i<p.sheets;i++){const leaf=new THREE.Mesh(geometry,[face,edge]);leaf.castShadow=true;leaf.receiveShadow=true;group.add(leaf);sheets.push(leaf);}
 const metal=new THREE.MeshStandardMaterial({color:0xcbd0d2,metalness:.86,roughness:.25}),torus=new THREE.TorusGeometry(R,p.wire/2,10,80),connector=new THREE.CylinderGeometry(p.wire/2,p.wire/2,p.pair,10);
 for(let j=0;j<p.count;j++){const y=-(p.count-1)*p.pitch/2+j*p.pitch;for(const d of [-1,1]){const wire=new THREE.Mesh(torus,metal);wire.rotation.x=Math.PI/2;wire.position.set(c,y+d*p.pair/2,t/2);wire.castShadow=true;group.add(wire);}const bridge=new THREE.Mesh(connector,metal);bridge.position.set(c-R,y,t/2);bridge.castShadow=true;group.add(bridge);}
 const hit=new THREE.Mesh(new THREE.BoxGeometry(30,p.height,30),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.position.set(-2,0,t/2);group.add(hit);
 function setTurns(turns){for(let i=0;i<sheets.length;i++){const pos=leafPose(p,i,turns);sheets[i].position.set(pos.x,0,pos.z);sheets[i].rotation.y=pos.rotation;}}
 setTurns(0);return{group,sheets,hit,setTurns,p};
}
export function disposeBook(book){const geometries=new Set(),materials=new Set();book.group.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}
