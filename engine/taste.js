import * as T from 'three'
import {camera,paint,s,arc,pi} from './world.js'
const noise=i=>.5+.5*Math.sin(i*113.41+42)
async function photo(path){
 const tex=await new T.TextureLoader().loadAsync(path)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
function cut(root,tex,label,size){
 const o=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.02,depthWrite:false,toneMapped:false}))
 o.userData.label=label;root.add(o);return o
}
export async function ember(root){
 const tex=await photo('./art/ember.png')
 const parts=['Sesame brioche','Tomato and greens','Cheddar and beef','Toasted base'].map((name,i)=>{
 const map=tex.clone();map.repeat.set(.5,.5);map.offset.set((i%2)*.5,i<2?.5:0);map.needsUpdate=true
 const o=cut(root,map,name,2.4);o.renderOrder=5-i;return o
 })
 const mist=paint(96,96,g=>{const grad=g.createRadialGradient(48,48,0,48,48,48);grad.addColorStop(0,'#fff6df99');grad.addColorStop(1,'#ffeecc00');g.fillStyle=grad;g.fillRect(0,0,96,96)})
 const steam=Array.from({length:42},(_,i)=>{
 const f=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));root.add(f);f.renderOrder=i%2?7:0;return f
 })
 return (t,cam,drag)=>{
 const lift=arc(t,0,.24,.31,.83)
 parts.forEach((o,i)=>{
 const start=.29+(3-i)*.112,drop=Math.max(0,Math.min(1,(t-start)/.195))
 const height=s(t,0,.19+i*.038)*(1-drop*drop)
 const impact=Math.max(0,drop===1?t-start-.195:0)
 const bounce=Math.sin(impact*63)*Math.exp(-impact*24)*.065
 o.position.set([0,.076,.035,.086][i]+Math.sin(i*3+t*6)*.17*height,[1.02,.52,-.036,-.707][i]+[1.1,.42,-.19,-.55][i]*height+bounce,.04*(3-i))
 o.rotation.z=height*[.13,-.1,.04,-.04][i]+bounce*.24
 })
 steam.forEach((o,i)=>{
 const u=(noise(i)*.78+t*1.6)%1
 o.position.set((i%3-1)*.52+.13*Math.sin(u*7+i%3)+.085*noise(i),-.18+u*2.35,.2*noise(i))
 o.scale.set(.21+u*.44,.49+u*.6,1)
 o.material.opacity=.14*Math.sin(pi*u)*(.4+lift)
 })
 camera(cam,(6.4+3.1*lift)*Math.max(1,.74/cam.aspect),Math.sin(drag)*.24,.03,[0,0,0],.07*Math.sin(t*2*pi))
 }
}
export async function bitter(root){
 const glass=cut(root,await photo('./art/bitter.png'),'Blood orange and ice',3)
 glass.renderOrder=2
 const geo=new T.PlaneGeometry(1,1,128,12),pos=geo.attributes.position
 const wet=new T.MeshPhysicalMaterial({color:0xff651a,metalness:.18,roughness:.08,clearcoat:1,transparent:true,opacity:.83,side:T.DoubleSide,depthWrite:false})
 const crown=new T.Mesh(geo,wet);root.add(crown);crown.userData.label='Splash sheet';crown.renderOrder=3
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,10,7),wet,160)
 root.add(drops);drops.frustumCulled=false;drops.renderOrder=4;drops.userData.label='Spray'
 const temp=new T.Object3D()
 return (t,cam,drag)=>{
 const a=arc(t,.19,.43,.48,.76)
 crown.visible=a>.001;drops.visible=t>.23&&t<.87
 for(let j=0;j<=12;j++)for(let i=0;i<=128;i++){
 const u=j/12,ang=pi*2*i/128,peak=.48+.22*Math.sin(ang*5+2)+.18*Math.cos(ang*9)+.09*Math.sin(ang*18+2)
 const r=.58+u*a*(.54+.12*Math.sin(ang*7))+.13*Math.sin(u*pi)*a
 pos.setXYZ(j*129+i,Math.cos(ang)*r,.95+u*a*(.45+peak)+.06*Math.sin(ang)*r,Math.sin(ang)*r)
 }
 pos.needsUpdate=true;geo.computeVertexNormals();crown.frustumCulled=false
 for(let i=0;i<160;i++){
 let ang=i*2.39996,u=Math.max(0,Math.min(1,(t-.23-noise(i)*.17)/.46)),r=.61+u*(.42+noise(i+9)*1.5)
 let size=(.008+.038*noise(i+5))*Math.sin(u*pi)
 temp.position.set(r*Math.cos(ang),1+u*(5+noise(i+45)*3)-8*u*u,r*Math.sin(ang))
 temp.scale.set(size,size*(1.1+Math.abs(.5-u)*2),size);temp.rotation.z=-Math.cos(ang)*u;temp.updateMatrix();drops.setMatrixAt(i,temp.matrix)
 }
 drops.instanceMatrix.needsUpdate=true
 camera(cam,(3.4+3.5*s(t,.02,.28)+2*a)*Math.max(1,.76/cam.aspect),.21*Math.sin(drag),.025,[0,.36+.28*a,0],.13*(1-t))
 }
}
