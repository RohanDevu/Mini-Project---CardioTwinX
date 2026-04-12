window.onload = function () {

let scene = new THREE.Scene();

let camera = new THREE.PerspectiveCamera(
    75,
    (window.innerWidth * 0.65) / window.innerHeight,
    0.1,
    1000
);

let renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById("heartCanvas"),
    antialias: true
});

renderer.setSize(window.innerWidth * 0.65, window.innerHeight);
renderer.setClearColor(0x000000);

// LIGHTING
let light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 5, 5);
scene.add(light);

let ambient = new THREE.AmbientLight(0x404040);
scene.add(ambient);

camera.position.z = 8;

// HEART GROUP
let heartGroup = new THREE.Group();
scene.add(heartGroup);

// MATERIALS
let heartMaterial = new THREE.MeshPhongMaterial({ color: 0xff4d6d, shininess: 80 });
let arteryMaterial = new THREE.MeshPhongMaterial({ color: 0xaa0000 });
let transparentMaterial = new THREE.MeshPhongMaterial({
    color: 0xffaaaa,
    transparent: true,
    opacity: 0.25
});

// LV
let lv = new THREE.Mesh(
    new THREE.SphereGeometry(2, 64, 64),
    heartMaterial
);
lv.scale.set(1, 1.3, 1);
lv.position.set(-0.5, -0.5, 0);
heartGroup.add(lv);

// RV
let rv = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 64, 64),
    heartMaterial
);
rv.scale.set(1, 1.2, 1);
rv.position.set(1, -0.3, 0);
heartGroup.add(rv);

// LA
let la = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 64, 64),
    heartMaterial
);
la.position.set(-0.5, 1.5, 0);
heartGroup.add(la);

// RA
let ra = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 64, 64),
    heartMaterial
);
ra.position.set(1.2, 1.3, 0);
heartGroup.add(ra);

// AORTA
let curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.5, 2, 0),
    new THREE.Vector3(-0.3, 3, 0.5),
    new THREE.Vector3(0.5, 3.5, 0),
    new THREE.Vector3(1, 3, -0.5)
]);

let aorta = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 64, 0.3, 32, false),
    arteryMaterial
);
heartGroup.add(aorta);

// CORONARY
let coronaryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.5, 0, 0),
    new THREE.Vector3(-1, 0.5, 1),
    new THREE.Vector3(0, 0.2, 1.5)
]);

let coronary = new THREE.Mesh(
    new THREE.TubeGeometry(coronaryCurve, 64, 0.15, 16, false),
    arteryMaterial
);
heartGroup.add(coronary);

// SHELL
let shell = new THREE.Mesh(
    new THREE.SphereGeometry(3, 64, 64),
    transparentMaterial
);
shell.scale.set(1, 1.2, 1);
heartGroup.add(shell);

// ANIMATION
window.currentLevel = 0;

function animate() {
    requestAnimationFrame(animate);

    heartGroup.rotation.y += 0.01;

    if (window.currentLevel === 3) {
        let scale = 1 + 0.05 * Math.sin(Date.now() * 0.01);
        heartGroup.scale.set(scale, scale, scale);
    } else {
        heartGroup.scale.set(1, 1, 1);
    }

    renderer.render(scene, camera);
}
animate();

// ==========================
// ✅ GLOBAL PREDICT FUNCTION
// ==========================

window.predict = async function () {

    let age = parseFloat(document.getElementById("age").value);
    let chol = parseFloat(document.getElementById("chol").value);
    let bp = parseFloat(document.getElementById("bp").value);

    // ❌ EMPTY CHECK
    if (isNaN(age) || isNaN(chol) || isNaN(bp)) {
        alert("Please enter all values");
        return;
    }

    // 🎯 RANGE VALIDATION
    if (age < 1 || age > 100) {
        alert("Age must be between 1 and 100");
        return;
    }

    if (chol < 100 || chol > 600) {
        alert("Cholesterol must be between 100 and 600");
        return;
    }

    if (bp < 60 || bp > 200) {
        alert("Blood Pressure must be between 60 and 200");
        return;
    }

    try {
        let response = await fetch("https://cardiotwinx-backend.onrender.com/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                age: age,
                sex: 1,
                cp: 1,
                trestbps: bp,
                chol: chol,
                thalach: 150,
                exang: 0
            })
        });

        let result = await response.json();
        console.log(result);

        document.getElementById("result").innerText =
            `Severity: ${result.severity} | Region: ${result.region}`;

        window.currentLevel = result.level;

        // 🎯 COLOR LOGIC
        let color;
        if (result.level === 0) color = 0x00ff88;
        else if (result.level === 1) color = 0xffff00;
        else if (result.level === 2) color = 0xff8800;
        else color = 0xff0000;

        heartGroup.children.forEach(part => {
            if (part.material) part.material.color.set(color);
        });

        // 🫀 REGION HIGHLIGHT
        if (result.region === "Coronary Arteries") {
            coronary.material.color.set(0xff0000);
        } else if (result.region === "Left Ventricle") {
            lv.material.color.set(0xff0000);
        } else if (result.region === "Blood Vessels") {
            aorta.material.color.set(0xff0000);
        }

    } catch (error) {
        console.error("Error:", error);
        alert("Failed to connect to backend");
    }
};

};