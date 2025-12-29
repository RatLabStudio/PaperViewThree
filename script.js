import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { CSS3DRenderer, CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// The Post-Processing Core
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// The Specific Effects
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BloomPass } from "three/addons/postprocessing/BloomPass.js";
import { FilmPass } from "three/addons/postprocessing/FilmPass.js";
import { RenderPixelatedPass } from "three/addons/postprocessing/RenderPixelatedPass.js";

// --- 1. Basic Scene Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(-2.25, 1.5, 6);
camera.lookAt(0, 0, 0);

// WebGL Renderer (for the model)
const documentBody = document.getElementById("documentBody");
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);
renderer.domElement.id = "threeCanvas";

// --- 2. CSS3D Renderer Setup ---
const cssRenderer = new CSS3DRenderer();
cssRenderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById("css-container").appendChild(cssRenderer.domElement);

// --- OrbitControls Setup ---
const controls = new OrbitControls(camera, renderer.domElement);

// Enable "Damping" for that smooth, professional feel
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Allow panning with right-click / two-finger touch
controls.enablePan = true;

// --- 3. Create the HTML/Canvas Element ---
const div = document.createElement("div");
div.id = "canvasDiv";
const canvasElement = document.createElement("canvas");
div.appendChild(canvasElement);
canvasElement.id = "screen";
canvasElement.width = 200;
canvasElement.height = 200;

// Draw something on the 2D canvas
const ctx = canvasElement.getContext("2d");
document.canvas = canvasElement;
document.ctx = ctx;

// Convert DOM element to a Three.js Object
const cssObject = new CSS3DObject(div);
cssObject.position.set(0, 0.85, 1.05); // Position it in 3D space
//cssObject.position.set(-0.49, 1.36, 3);
cssObject.scale.set(0.01, 0.01, 0.01); // CSS units are pixels, so scale down
cssObject.rotation.x = -0.21;
scene.add(cssObject);

// Create GL plane
let material = new THREE.MeshLambertMaterial({ color: 0x000000 });
material.side = THREE.DoubleSide;
material.opacity = 0;
material.transparent = true;
material.blending = THREE.NoBlending; // allows the GL plane to occlude the CSS plane

let geometry = new THREE.PlaneGeometry(cssRenderer.width, cssRenderer.height);

let meshBlend = new THREE.Mesh(geometry, material);
meshBlend.position.copy(cssObject.position);
meshBlend.rotation.copy(cssObject.rotation);
meshBlend.scale.set(cssObject.scale.x * 199, cssObject.scale.y * 199, cssObject.scale.z * 199);

scene.add(meshBlend);

// --- 4. Load your Model ---
let scale = 0.075;
const loader = new GLTFLoader();

let mainModel = null;
loader.load("scene.glb", (gltf) => {
  mainModel = gltf.scene;
  scene.add(mainModel);

  let model = gltf.scene;

  model.scale.x = scale;
  model.scale.y = scale;
  model.scale.z = scale;

  model.position.set(0, 0, 0);
});

let technical = null;
loader.load("technical.glb", (gltf) => {
  technical = gltf.scene;

  let model = gltf.scene;

  model.scale.x = scale;
  model.scale.y = scale;
  model.scale.z = scale;

  model.position.set(0, 0, 0);
});

const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(5, 10, 7);
scene.add(light);
scene.add(new THREE.AmbientLight(0xffffff, 0.5));

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const unrealBloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.05, 0.05, 0.05);
composer.addPass(unrealBloomPass);

/*const pixelatedPass = new RenderPixelatedPass(window.innerWidth / 768, scene, camera);
composer.addPass(pixelatedPass);*/

const filmPass = new FilmPass(window.innerWidth / 5000, false);
composer.addPass(filmPass);

const bloomPass = new BloomPass(1, 5, 0.5);
composer.addPass(bloomPass);

const outputPass = new OutputPass();
composer.addPass(outputPass);

// --- 5. Animation ---
function animate() {
  requestAnimationFrame(animate);

  controls.update();

  cssRenderer.render(scene, camera);
  composer.render(scene, camera);
}

window.addEventListener("resize", () => {
  const width = window.innerWidth;
  const height = window.innerHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  // Sync WebGL
  renderer.setSize(width, height);

  // Sync CSS3D
  cssRenderer.setSize(width, height);

  // Force a re-render to prevent "ghosting" or offsets during the frame shift
  composer.render(scene, camera);
  cssRenderer.render(scene, camera);
});

animate();

let loaded = "mainModel";
function toggleModel() {
  if (loaded == "mainModel") {
    scene.remove(mainModel);
    if (technical) scene.add(technical);
    loaded = "technical";
  } else {
    if (mainModel) scene.add(mainModel);
    scene.remove(technical);
    loaded = "mainModel";
  }
}
document.toggleModel = toggleModel;