import * as T from 'three'
import {turn,ring,track,s,arc,pi,paint,camera,shadow} from './world.js'
const brass=0xe5ab6e,steel=0xc6c7cb,ink=0x1b2025
function cut(group,name,shape,depth,color,y,bevel=.004){
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:18})
 geo.rotateX(-pi/2)
 const part=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:.85,roughness:.24}))
 part.userData.label=name;part.position.y=y;group.add(part);return part
}
function gear(group,n,r,x,z,y,color){
 const sh=new T.Shape()
 for(let i=0;i<n;i++)for(let [f,m] of [[0,.94],[.17,1],[.48,1],[.66,.94]]){
 const a=pi*2*(i+f)/n
 sh[i+f===0?'moveTo':'lineTo'](r*m*Math.cos(a),r*m*Math.sin(a))
 }
 sh.closePath()
 for(let i=0;i<6;i++){
 const a=i*pi/3,path=new T.Path()
 path.absarc(0,0,r*.78,a+.09,a+.96,false);path.absarc(0,0,r*.25,a+.85,a+.2,true);path.closePath();sh.holes.push(path)
 }
 const hole=new T.Path();hole.absarc(0,0,.026,0,2*pi,true);sh.holes.push(hole)
 const obj=cut(group,'Wheel · '+n+' teeth',sh,.029,color,y,.002);obj.position.x=x;obj.position.z=z
 const pin=ring(obj,'Jeweled bearing',.003,.034,.025,.02,0x972749,.35,.15)
 return obj
}
export function time(root){
 const casework=turn(root,'Brushed case',[[.86,-.24],[.94,-.24],[1,-.2],[1.025,-.15],[1.025,.092],[1,.126],[.92,.14],[.86,.11],[.86,-.24]],steel)
 const back=ring(root,'Case back',.002,.96,-.27,.064,ink)
 const rim=turn(root,'Gold bezel',[[.82,.106],[.986,.106],[1,.129],[.947,.185],[.837,.185],[.82,.168],[.82,.106]],brass)
 const glass=turn(root,'Crystal',[[.001,.187],[.83,.187],[.828,.2],[.6,.216],[.001,.222]],0x93afbd,.6,.09,128,{transparent:true,opacity:.105,depthWrite:false})
 const dial=ring(root,'Dial',.001,.864,.004,.046,0x13292d,.63,.36)
 const dialMap=paint(1024,1024,g=>{
 g.translate(512,512);g.fillStyle='#ffe6b7';g.textAlign='center'
 for(let i=0;i<300;i++){g.rotate(pi/150);g.fillRect(i%25?-1:-5,-483,i%25?2:10,i%25?(i%5?7:19):60)}
 g.font='bold 30px Georgia';g.fillText('D I I S L A B',0,-200);g.font='17px monospace';g.fillText('C A L I B R E    0 1',0,235)
 })
 const print=new T.Mesh(new T.PlaneGeometry(1.67,1.67),new T.MeshBasicMaterial({map:dialMap,transparent:true,depthWrite:false}));print.rotation.x=-pi/2;print.position.y=.052;dial.add(print)
 const gears=[[40,.34,0,0],[32,.272,.576,0],[28,.238,-.544,0],[28,.238,0,-.544],[24,.204,0,.51]].map(([n,r,x,z],i)=>gear(root,n,r,x,z,-.107,i%2?steel:brass))
 const plate=ring(root,'Movement plate',.03,.86,-.18,.06,0x57585b)
 for(let i=0;i<12;i++){
 const b=ring(plate,'Bridge screw',.002,.027,-.121,.024,steel);b.position.set(.788*Math.sin(i*pi/6),0,.788*Math.cos(i*pi/6))
 }
 const hands=[.43,.646,.742].map((r,i)=>{
 let w=[.031,.02,.006][i],shape=new T.Shape()
 shape.moveTo(-w,-.105);shape.lineTo(-w,r*.82);shape.lineTo(0,r);shape.lineTo(w,r*.82);shape.lineTo(w,-.105);shape.closePath()
 const o=cut(root,['Hour hand','Minute hand','Sweep hand'][i],shape,.008,i===2?0xf54b17:brass,.077+.028*i,.002)
 ring(o,'Arbor',.003,.044,0,.014,brass);return o
 })
 const crown=ring(root,'Crown',.002,.106,0,.155,brass)
 crown.rotation.z=-pi/2;crown.position.set(1,-.04,0)
 for(let j=0;j<9;j++)ring(crown,'Knurl',.1,.111,.013+j*.016,.007,steel)
 const path=track([[0,{r:4.7,a:1.04,z:-.4}],[.22,{r:2.61,a:1.32,z:.19}],[.43,{r:6.7,a:.38,z:.84}],[.64,{r:4.4,a:.14,z:1.2}],[.8,{r:7.6,a:-.18,z:1.05}],[1,{r:4.4,a:1.37,z:0}]])
 return (t,cam,drag,narrow)=>{
 const p=path(t),lift=(a,b)=>arc(t,a,b,.74+(.38-a)*.22,.93+(.38-a)*.15)
 glass.position.y=lift(.08,.38)*1.66;rim.position.y=lift(.14,.41)*1.4
 hands.forEach((o,i)=>{o.rotation.y=[.98,-1.02,0][i]-t*pi*2/[720,60,1][i];o.position.y=.077+.028*i+(.86+i*.151)*lift(.24-i*.03,.47-i*.025)})
 dial.position.y=.634*lift(.28,.5)
 gears.forEach((o,i)=>{o.rotation.y=t*2*pi*(i?-40/[40,32,28,28,24][i]:1);o.position.y=-.107+(.47-i*.063)*lift(.35+.024*i,.57+.024*i)})
 plate.position.y=-.55*lift(.37,.62);back.position.y=-1.05*lift(.24,.54);crown.position.x=1+.38*lift(.2,.48)
 camera(cam,p.r*Math.max(1,.95/cam.aspect),drag,p.a,[0,.23*lift(.22,.55),0],narrow?(p.z-.4)*.37:p.z)
 }
}
export function noir(root){
 const dark=0x201620
 const bottle=turn(root,'Fluted smoked glass',[[.001,-1],[.64,-1],[.7,-.976],[.75,-.91],[.752,-.82],[.752,.42],[.746,.49],[.71,.56],[.62,.605],[.295,.656],[.226,.702],[.226,.814],[.18,.815],[.18,.64],[.635,.51],[.661,-.82],[.001,-.84]],0x422132,.45,.12,384,{transparent:true,opacity:.78,depthWrite:false})
 const pos=bottle.geometry.attributes.position
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i),a=Math.atan2(x,z)
 let k=1+.019*Math.cos(64*a)*s(Math.hypot(x,z),.7,.74)
 pos.setXYZ(i,x*k,pos.getY(i),z*k)
 }
 bottle.geometry.computeVertexNormals()
 turn(root,'Ambery concentrate',[[.001,-.845],[.64,-.845],[.646,.36],[.616,.352],[.002,.352]],0x861f0f,.26,.23)
 const collar=turn(root,'Collar',[[.12,.732],[.244,.732],[.254,.748],[.254,.852],[.242,.869],[.115,.869],[.12,.732]],brass)
 const nozzle=ring(root,'Atomizer',.001,.128,.85,.23,steel)
 const outlet=ring(nozzle,'Orifice',.001,.028,.118,.016,dark);outlet.position.y=1.008;outlet.rotation.x=pi/2
 const cap=turn(root,'Obsidian cap',[[.16,.862],[.417,.862],[.443,.888],[.443,1.311],[.417,1.34],[.001,1.34],[.001,1.21],[.16,1.21],[.16,.862]],dark,.74,.195,16)
 ring(cap,'Cap trim',.409,.438,.882,.021,brass)
 const inkMap=paint(768,512,g=>{g.fillStyle='#180e13';g.fillRect(0,0,768,512);g.strokeStyle=g.fillStyle='#ffe1b2';g.lineWidth=3;g.strokeRect(14,14,740,484);g.textAlign='center';g.font='32px monospace';g.fillText('D I I S L A B',384,105);g.font='138px Georgia';g.fillText('NOIR',384,293);g.font='25px monospace';g.fillText('E A U   D E   P A R F U M',384,423)})
 const label=new T.Mesh(new T.CylinderGeometry(.773,.773,.636,64,1,true,-.69,1.38),new T.MeshStandardMaterial({map:inkMap,metalness:.28,roughness:.41}));label.position.y=-.18;label.userData.label='Hot foil label';root.add(label)
 const mist=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshStandardMaterial({color:0xffe6c1,roughness:.18,metalness:.7}),350)
 root.add(mist);mist.frustumCulled=false;mist.userData.label='Fragrance mist'
 const ob=new T.Object3D()
 shadow(root,3.8,2,-1.03)
 const path=track([[0,{r:5.35,a:-.64,h:.14}],[.25,{r:3.85,a:.41,h:.49}],[.48,{r:5.96,a:1.2,h:.58}],[.65,{r:4.38,a:1.09,h:.91}],[.8,{r:6.53,a:.68,h:.62}],[1,{r:5.1,a:0,h:.12}]])
 return (t,cam,drag)=>{
 const p=path(t),lift=arc(t,.17,.42,.71,.96)
 cap.position.y=1.06*lift;cap.rotation.y=1.57*lift;nozzle.position.y=-.09*arc(t,.48,.54,.67,.72)
 for(let i=0;i<mist.count;i++){
 let u=Math.max(0,Math.min(1,(t-.515-(i%21)*.005)/.236)),a=i*2.39996,r=u*(.15+(i%17)/17*.72)
 ob.position.set(Math.sin(a)*r,.931+Math.cos(a)*r-.28*u*u,.16+u*2.2);ob.scale.setScalar(.009*Math.sin(pi*u));ob.updateMatrix();mist.setMatrixAt(i,ob.matrix)
 }
 mist.instanceMatrix.needsUpdate=true
 camera(cam,p.r*Math.max(1,.66/cam.aspect),p.a+drag,.073,[0,p.h,.37*arc(t,.45,.53,.7,.84)],.095*lift)
 }
}
