import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { FontLoader } from 'https://unpkg.com/three@0.160.0/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'https://unpkg.com/three@0.160.0/examples/jsm/geometries/TextGeometry.js';

// Setup Scene, Camera, and Renderer
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// Add Lighting for 3D Text
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 2, 100);
pointLight.position.set(0, 10, 20);
scene.add(pointLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(10, 20, 10);
scene.add(dirLight);

// Create a large plane for low-poly terrain effect (Vector Grid)
const terrainGeometry = new THREE.PlaneGeometry(200, 200, 60, 60);
const positions = terrainGeometry.attributes.position;

for (let i = 0; i < positions.count; i++) {
    const z = (Math.random() * 3) - 1.5;
    positions.setZ(i, z);
}
terrainGeometry.computeVertexNormals();

const wireframeMaterial = new THREE.MeshBasicMaterial({ 
    color: 0x00ff00, 
    wireframe: true,
    transparent: true,
    opacity: 0.15
});

const terrain = new THREE.Mesh(terrainGeometry, wireframeMaterial);
terrain.rotation.x = -Math.PI / 2;
terrain.position.y = -10;
scene.add(terrain);

// Add floating geometric shapes
const shapes = [];
const geometries = [
    new THREE.IcosahedronGeometry(2, 0),
    new THREE.OctahedronGeometry(2, 0),
    new THREE.TetrahedronGeometry(2, 0)
];

for(let i = 0; i < 35; i++) {
    const geo = geometries[Math.floor(Math.random() * geometries.length)];
    const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.2
    });
    
    const mesh = new THREE.Mesh(geo, mat);
    
    // Push them back and around so they don't block the text
    mesh.position.set(
        (Math.random() - 0.5) * 100,
        Math.random() * 40 - 10,
        (Math.random() - 0.5) * 60 - 20 // Mostly behind or around the text
    );
    
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    
    const speed = {
        x: (Math.random() - 0.5) * 0.01,
        y: (Math.random() - 0.5) * 0.01,
        z: (Math.random() - 0.5) * 0.01,
    }
    
    const floatSpeed = Math.random() * 0.002 + 0.001;
    const floatOffset = Math.random() * Math.PI * 2;
    
    shapes.push({ mesh, speed, floatSpeed, floatOffset, initialY: mesh.position.y });
    scene.add(mesh);
}

// 3D Text
const loader = new FontLoader();
let textGroup = new THREE.Group();
scene.add(textGroup);

// Load the font and generate text meshes
loader.load('https://unpkg.com/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json', function (font) {
    const lines = [
        "Thank You So Much AQSA",
        "for the best surprise I have ever got in my life,",
        "It really made my day,",
        "I LOVE YOU SO MUCH!"
    ];

    const textMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffffff,
        metalness: 0.1,
        roughness: 0.1 // Shinier
    });

    let yOffset = 5;
    lines.forEach((line, index) => {
        const size = (index === 0 || index === 3) ? 1.8 : 0.9; // Increased base size
        const textGeo = new TextGeometry(line, {
            font: font,
            size: size,
            height: 0.6, // Deeper 3D extrusion
            curveSegments: 12,
            bevelEnabled: true,
            bevelThickness: 0.1,  // Much thicker bevel
            bevelSize: 0.06,      // Wider bevel for a bolder look
            bevelOffset: 0,
            bevelSegments: 5
        });

        textGeo.computeBoundingBox();
        const xOffset = -0.5 * (textGeo.boundingBox.max.x - textGeo.boundingBox.min.x);
        
        const textMesh = new THREE.Mesh(textGeo, textMaterial);
        textMesh.position.set(xOffset, yOffset, 0);
        
        yOffset -= (size + 1.4); // Spacing between lines
        
        textGroup.add(textMesh);
    });
});

camera.position.z = 35;
camera.position.y = 2;

let hue = 0;
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    
    const elapsedTime = clock.getElapsedTime();

    // Color animation through the spectrum
    hue += 0.001;
    if (hue > 1) hue = 0;
    
    const vectorColor = new THREE.Color().setHSL(hue, 1, 0.6);
    const bgColor = new THREE.Color().setHSL(hue, 1, 0.04); 
    const pointLightColor = new THREE.Color().setHSL((hue + 0.5) % 1, 1, 0.6); // Complementary color light
    
    wireframeMaterial.color = vectorColor;
    document.body.style.backgroundColor = `#${bgColor.getHexString()}`;
    pointLight.color = pointLightColor; // Subtle dynamic lighting on the text
    
    shapes.forEach(shape => {
        shape.mesh.material.color = vectorColor;
        shape.mesh.rotation.x += shape.speed.x;
        shape.mesh.rotation.y += shape.speed.y;
        shape.mesh.rotation.z += shape.speed.z;
        shape.mesh.position.y = shape.initialY + Math.sin(elapsedTime * shape.floatSpeed * 1000 + shape.floatOffset) * 2;
    });

    // Animate text group floating smoothly
    if (textGroup) {
        textGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.5;
        // Slight rotation to add 3D feel
        textGroup.rotation.y = Math.sin(elapsedTime * 0.5) * 0.1;
        textGroup.rotation.x = Math.sin(elapsedTime * 0.8) * 0.05;
    }

    terrain.rotation.z += 0.0005;
    
    camera.position.x = Math.sin(elapsedTime * 0.1) * 3;
    camera.lookAt(0, 2, 0);

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
