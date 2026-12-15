import * as T from "three";
import { car } from "./car.js";
import { pulse } from "./acoustic.js";
import { shoe } from "./shoe.js";
import { bitter } from "./taste.js";
import { time, noir } from "./objects.js";
function north(root) {
  const mat = new T.ShaderMaterial({
    uniforms: { phase: { value: 0 } },
    vertexShader:
      "varying vec2 q;void main(){q=uv; gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 q;uniform float phase;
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
 gl_FragColor=vec4(col,1.);}`,
  });
  const o = new T.Mesh(new T.PlaneGeometry(2, 2), mat);
  o.frustumCulled = false;
  root.add(o);
  return (t, cam, drag) => {
    mat.uniforms.phase.value = t + drag;
  };
}
export const works = [
  [
    "apex",
    "Apex",
    "Automotive",
    car,
    "#97563d",
    [
      "Scroll through the bend.",
      "The front wheels turn into the corner.",
      "Tree shadows sweep across the paint.",
      "The rear wing catches the light.",
      "The road opens up.",
    ],
  ],
  [
    "pulse",
    "Pulse",
    "Electronics",
    pulse,
    "#ad8d72",
    [
      "Fourteen turns of copper.",
      "The camera follows the voice coil.",
      "The cone moves toward the basket.",
      "A permanent magnet surrounds the coil gap.",
      "The moving assembly seats inside the basket.",
    ],
  ],
  [
    "ember",
    "Ember",
    "Food",
    null,
    "#ac4121",
    [
      "A sesame bun under the knife.",
      "Steam drifts past the toasted edges.",
      "Hot cheddar folds over the patty.",
      "Ketchup slips over the edge.",
      "Lettuce, cheese and a toasted bun.",
    ],
  ],
  [
    "bitter",
    "Bitter",
    "Beverages",
    bitter,
    "#d94c0d",
    [
      "Cold glass. Blood orange. A single block of ice.",
      "Watch the rim as the liquid climbs.",
      "A thin sheet opens into a crown.",
      "The spray breaks into individual drops.",
      "The surface settles.",
    ],
  ],
  [
    "stride",
    "Stride",
    "Footwear",
    shoe,
    "#7c8174",
    [
      "One silhouette joins 25 mesh sections.",
      "The lacing lifts above the tongue.",
      "The molded sole separates from the upper.",
      "Webbing and lace loops settle in sequence.",
      "The last turn reveals the tread.",
    ],
  ],
  [
    "calibre",
    "Calibre",
    "Precision",
    time,
    "#385351",
    [
      "A mechanical study in gold and steel.",
      "Follow the sweep hand under the crystal.",
      "The bezel rises and the hands clear the dial.",
      "Five pierced wheels turn beneath the face.",
      "The hands return to their common axis.",
    ],
  ],
  [
    "noir",
    "Noir",
    "Fragrance",
    noir,
    "#682235",
    [
      "A studio fragrance concept in smoked glass.",
      "Light catches the ribs of the bottle.",
      "The cap turns away from the atomizer.",
      "A brief press releases a cone of mist.",
      "The cap closes over the collar.",
    ],
  ],
  [
    "suomi",
    "Suomi Horizons",
    "Immersive storytelling",
    north,
    "#153e56",
    [
      "Finland’s landscape and heritage in an immersive web story by Diis.",
      "A Nordic sky study introduces the original experience.",
      "Explore the original case for images and narration.",
      "The horizon folds into its reflection.",
      "Visit the original case study by Diis.",
    ],
  ],
];
export const processSteps = [
  [
    "Direction",
    "We begin with the moment a customer should remember. A treatment defines the shot, material and movement that carry it.",
  ],
  [
    "Geometry",
    "We inspect reference photography and product files, separate moving parts and set each pivot before animation.",
  ],
  [
    "Motion",
    "We block the camera and the assembly together. Short playbacks expose collisions and awkward cuts before final rendering.",
  ],
  [
    "Delivery",
    "Campaign films, product loops and interactive launches need different formats. We prepare the agreed cuts, web assets and credits.",
  ],
];

export const notes = {
  apex: [
    "Through the bend",
    "A trackside pan slows as the car passes the lens. Inspect wheel opens a separate engineering study from Car Concept. The model depicts a different vehicle.",
    "Film by Harvey Tan Villarino via Pexels. Wheel adapted from Car Concept by Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0.",
  ],
  pulse: [
    "From signal to movement",
    "The camera follows the copper winding before pulling out to reveal the magnetic assembly. Inspect driver opens the interactive design study.",
    "Original acoustic concept. Blender Cycles and Open Image Denoise. Illustrative geometry.",
  ],
  ember: [
    "Weight and temperature",
    "A kitchen montage from three photographers. Scrub back through the sauce, the placement of the cheeseburger patty and the heat of the grill. Each setup features a different burger.",
    "Film by Ron Lach, Mihman Duğanlı and Aida Shukuhi via Pexels.",
  ],
  bitter: [
    "The edge of the glass",
    "The first shot crops tightly into the ice. At the rim, the liquid opens into an uneven crown. Each droplet follows a separate arc before the shot resolves on the full glass.",
    "An ImageGen glass, ice and condensation plate with a procedural splash surface and particles.",
  ],
  stride: [
    "Reading the silhouette",
    "The sole drops away and the upper keeps the footprint of the shoe. Turn the assembly to follow the webbing from one side to the other as the tongue lifts.",
    "Shopify model under CC BY 4.0. We grouped 25 mesh sections into seven animated layers.",
  ],
  calibre: [
    "Time in layers",
    "The hands rise in order, with the seconds hand leaving first. Under the dial, five pierced wheels rotate at different speeds. Drag sideways during the separation to look down through the case.",
    "Original illustrative movement with a procedural dial and jewel bearings.",
  ],
  noir: [
    "Glass, metal and air",
    "The moving reflection travels across sixty-four ribs before catching the collar. The cap lifts and rotates while the nozzle compresses, sending a cone of fine droplets past the lens.",
    "Original fragrance concept. The bottle, label and atomizer are generated in 3D.",
  ],
  suomi: [
    "Horizons of Heritage",
    "The original immersive case by Diis explores Finnish heritage through images, narration and web interaction. The northern lights here introduce that separate production.",
    "Original web experience by Diis. This introduction uses a procedural aurora shader.",
  ],
};
export const partNotes = {
  Yoke: "Rear return path for magnetic flux",
  Pole: "Center of the magnetic gap",
  Magnet: "Permanent field source",
  Plate: "Concentrates flux around the coil",
  Basket: "Supports the moving assembly",
  Trim: "Copper rim inlay",
  Former: "Carries the winding",
  "Copper voice coil": "Current through the winding moves the cone",
  Cone: "Pushes air to create sound",
  Surround: "Flexible edge suspension",
  Dome: "Dust protection for the gap",
  Bond: "Joins the dome and diaphragm",
};
