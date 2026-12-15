import * as T from 'three'
import {turn,ring,track,mechanism,s,arc,pi,paint} from './world.js'
export function pulse(root){
 const silver=0xcccccc,black=0x292a2c,cu=0xf47735
 ring(root,'Yoke',.11,.69,-.39,.075,silver)
 ring(root,'Pole',.11,.305,-.315,.32,silver)
 ring(root,'Magnet',.387,.67,-.315,.205,black)
 ring(root,'Plate',.387,.72,-.11,.09,silver)
 turn(root,'Basket',[[.69,-.1],[.74,-.1],[.97,.1],[1.08,.1],[1.08,.21],[1,.21],[1,.14],[.94,.14],[.69,-.055],[.69,-.1]],black)
 ring(root,'Trim',1.076,1.084,.135,.026,cu)
 const winding=new T.Group();winding.name='Coil';root.add(winding)
 const path=[]
 for(let i=0;i<=1400;i++){let a=28*pi*i/1400;path.push(new T.Vector3(.335*Math.cos(a),-.176+i*.00018,.335*Math.sin(a)))}
 const wire=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),1400,.0088,8,false),new T.MeshStandardMaterial({color:cu,metalness:.83,roughness:.21}))
 wire.userData.label='Copper voice coil';winding.add(wire)
 ring(root,'Former',.317,.325,-.18,.285,cu)
 turn(root,'Cone',[[.315,.09],[.84,.192],[.84,.22],[.315,.12],[.315,.09]],0x262525,.54,.42)
 turn(root,'Surround',[[.83,.195],[1,.195],[1,.225],...Array.from({length:23},(_,i)=>[.915+.083*Math.cos(i*pi/22),.225+.062*Math.sin(i*pi/22)]),[.83,.195]],0x222020,.06,.53)
 turn(root,'Dome',[[.0001,.085],[.34,.085],...Array.from({length:34},(_,i)=>[.34*Math.cos(i*1.5707/33),.117+.163*Math.sin(i*1.5707/33)])],silver,.93,.27)
 ring(root,'Bond',.325,.35,.112,.02,cu)
 const ink=paint(1024,1024,g=>{
 g.translate(512,512);g.fillStyle='#d9d4c7';g.textAlign='center';g.font='600 13px monospace'
 for(let i=0;i<360;i++){g.save();g.rotate(i*pi/180);if(i%180>17&&i%180<163)g.fillRect(-1,-491,i%10?1:2,i%10?5:12);g.restore()}
 for(let str of ['DIISLAB   /   PULSE','ACOUSTIC   SERIES     01']){
 for(let i=0;i<str.length;i++){g.save();g.rotate((i-(str.length-1)/2)*.021);g.fillText(str[i],0,-479);g.restore()}g.rotate(pi)}
 })
 const etch=new T.Mesh(new T.RingGeometry(1.005,1.077,144),new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false}))
 etch.rotation.x=-pi/2;etch.position.y=.211;root.getObjectByName('Basket').add(etch)
 const tracks=[['Dome',1.85,0,.32],['Bond Cone Surround',1.26,.08,.54],['Former Coil',.54,.25,.68],['Pole Yoke',-1.8,.12,.58],['Magnet',-1.15,.36,.78],['Plate',-.68,.54,.93],['Basket Trim',-.22,.68,1]].flatMap(([names,y,start,end])=>names.split(' ').map(name=>({name,offset:[0,y,0],start,end})))
 const seek=mechanism(root,tracks)
 const pathKeys=[[0,0,1.01,.73,0,4.65],[.19,.43,.48,1.17,.09,5.25],[.36,.78,.12,1.31,.45,2.02],[.45,.83,-.075,1.51,.49,1.68],[.64,1,.24,1.16,.06,6.35],[.75,1,-.28,1.38,.05,6.4],[.9,.42,.55,.92,.19,5.1],[1,0,1.01,.73,0,4.65]]
 const line=track(pathKeys.map(([t,open,elev,roll,y,d])=>[t,{open,elev,roll,y,d}]))
 return (t,cam,drag,portrait)=>{
 const pose=line(t);seek(pose.open)
 const macro=arc(t,.19,.32,.48,.64),spread=s(pose.open,0,.4)
 const a=pose.elev+Math.min(.46,Math.max(-.87,drag))
 const dist=portrait?Math.max(pose.d/Math.min(cam.aspect,.59)*.91,8.5+6*spread)*(1-macro)+macro*pose.d*Math.max(1,.74/cam.aspect):pose.d*Math.max(1,1.39/cam.aspect)*(1+.18*spread*(1-macro))
 cam.position.set(0,pose.y+dist*Math.sin(a),dist*Math.cos(a));cam.lookAt(0,pose.y,0);cam.rotateZ(portrait?(pose.roll-1.22)*.47:pose.roll)
 }
}
