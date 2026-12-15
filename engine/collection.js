import * as T from 'three'
import {car} from './car.js'
import {pulse} from './acoustic.js'
import {shoe} from './shoe.js'
import {ember,bitter} from './taste.js'
import {time,noir} from './objects.js'
function north(root){
 const mat=new T.ShaderMaterial({
 uniforms:{phase:{value:0}},
 vertexShader:'varying vec2 q;void main(){q=uv; gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 q;uniform float phase;
 void main(){
 vec2 uv=vec2(q.x,abs(q.y-.31));
 if(q.y<.31)uv.x+=.005*sin(q.y*800.+phase*19.);
 float x=uv.x+phase*.28;
 vec3 col=mix(vec3(.015,.045,.112),vec3(.18,.34,.45),exp(-uv.y*7.));
 for(int i=1;i<=5;i++){
 float k=float(i);
 float edge=.19+.065*sin(x*5.+k*.52)+.03*cos(x*14.+k*.83)+.025*k;
 float d=uv.y-edge;
 col+=mix(vec3(.02,.26,.18),vec3(.09,.13,.31),d*4.)*smoothstep(-.012,.013,d)*exp(-max(0.,d)*13.)*(.75+.25*cos(120.*x+sin(x*21.)*8.+k));
 }
 float hill=.03+.018*sin(19.*x)+.027*sin(6.*x)+.007*cos(124.*x)+.005*sin(x*331.);
 if(uv.y<hill)col=vec3(.008,.015,.029);
 if(q.y<.31)col*=.53+.12*cos(q.y*925.+phase*40.);
 gl_FragColor=vec4(col,1.);}`
 })
 const o=new T.Mesh(new T.PlaneGeometry(2,2),mat);o.frustumCulled=false;root.add(o)
 return(t,cam,drag)=>{mat.uniforms.phase.value=t+drag}
}
export const works=[
 ['apex','Apex','Automotive',car,'#97563d',['Scroll to drive. Drag to orbit. Tap a component to identify it.','Follow the front axle into the rim.','Tire, wheel and brake pull away on separate tracks.','The shell lifts clear of the cabin.','Wheel, brake and body return to the road.']],
 ['pulse','Pulse','Electronics',pulse,'#ad8d72',['Twelve parts form one acoustic driver.','The cap lifts away from the cone.','Fourteen turns of copper carry the signal.','A permanent magnet surrounds the coil gap.','The moving assembly seats inside the basket.']],
 ['ember','Ember','Food',ember,'#ac4121',['A brioche stack, taken apart in midair.','Steam drifts past the toasted edges.','The patty lands first.','Cold tomato and lettuce follow the hot cheddar.','A sesame crown closes the stack.']],
 ['bitter','Bitter','Beverages',bitter,'#d94c0d',['Cold glass. Blood orange. A single block of ice.','Watch the rim as the liquid climbs.','A thin sheet opens into a crown.','The spray breaks into individual drops.','The surface settles.']],
 ['stride','Stride','Footwear',shoe,'#7c8174',['One silhouette joins 25 mesh sections.','The lacing lifts above the tongue.','The molded sole separates from the upper.','Webbing and lace loops settle in sequence.','The last turn reveals the tread.']],
 ['calibre','Calibre','Precision',time,'#385351',['A mechanical study in gold and steel.','Follow the sweep hand under the crystal.','The bezel rises and the hands clear the dial.','Five pierced wheels turn beneath the face.','The hands return to their common axis.']],
 ['noir','Noir','Fragrance',noir,'#682235',['A studio fragrance concept in smoked glass.','Light catches the ribs of the bottle.','The cap turns away from the atomizer.','A brief press releases a cone of mist.','The cap closes over the collar.']],
 ['suomi','Suomi Horizons','Immersive storytelling',north,'#153e56',['Finland’s landscape and heritage in an immersive web story by Diis.','A Nordic sky study introduces the original experience.','Explore the original case for images and narration.','The horizon folds into its reflection.','Visit the original case study by Diis.']]
]
export const processSteps=[
 ['Direction','We begin with the moment a customer should remember. A treatment defines the shot, material and movement that carry it.'],
 ['Geometry','We inspect reference photography and product files, separate moving parts and set each pivot before animation.'],
 ['Motion','We block the camera and the assembly together. Short playbacks expose collisions and awkward cuts before final rendering.'],
 ['Delivery','Campaign films, product loops and interactive launches need different formats. We prepare the agreed cuts, web assets and credits.']
]
