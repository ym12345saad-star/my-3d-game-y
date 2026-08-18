import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x9bdcff);
scene.fog = new THREE.Fog(0x9bdcff, 35, 120);


// ================================
// CAMERA
// ================================

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);

camera.position.set(0, 5, 12);


// ================================
// RENDERER
// ================================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.shadowMap.enabled = true;

renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;

document
    .getElementById("game")
    .appendChild(renderer.domElement);


// ================================
// LIGHT
// ================================

const hemiLight =
    new THREE.HemisphereLight(
        0xffffff,
        0x507a3b,
        2
    );

scene.add(hemiLight);


const sun =
    new THREE.DirectionalLight(
        0xffffff,
        3
    );

sun.position.set(
    30,
    40,
    20
);

sun.castShadow = true;

sun.shadow.mapSize.width = 2048;
sun.shadow.mapSize.height = 2048;

scene.add(sun);


// ================================
// GROUND
// ================================

const ground =
    new THREE.Mesh(
        new THREE.PlaneGeometry(
            150,
            150
        ),
        new THREE.MeshStandardMaterial({
            color: 0x62a64b,
            roughness: 1
        })
    );

ground.rotation.x =
    -Math.PI / 2;

ground.receiveShadow = true;

scene.add(ground);


// ================================
// ROAD
// ================================

const road =
    new THREE.Mesh(
        new THREE.PlaneGeometry(
            12,
            120
        ),
        new THREE.MeshStandardMaterial({
            color: 0x555b60,
            roughness: 0.9
        })
    );

road.rotation.x =
    -Math.PI / 2;

road.position.y =
    0.02;

scene.add(road);


// ================================
// SIDEWALKS
// ================================

function sidewalk(x) {

    const mesh =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                2,
                0.25,
                120
            ),
            new THREE.MeshStandardMaterial({
                color: 0xbab7ad
            })
        );

    mesh.position.set(
        x,
        0.12,
        0
    );

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    scene.add(mesh);
}

sidewalk(-7);
sidewalk(7);


// ================================
// TREES
// ================================

function createTree(x, z) {

    const tree =
        new THREE.Group();


    const trunk =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.35,
                0.5,
                3,
                12
            ),
            new THREE.MeshStandardMaterial({
                color: 0x70452a
            })
        );

    trunk.position.y = 1.5;

    trunk.castShadow = true;

    tree.add(trunk);


    const crown =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                1.8,
                20,
                20
            ),
            new THREE.MeshStandardMaterial({
                color: 0x23803c
            })
        );

    crown.position.y = 4;

    crown.castShadow = true;

    tree.add(crown);


    tree.position.set(
        x,
        0,
        z
    );

    scene.add(tree);
}


for (
    let z = -50;
    z <= 50;
    z += 10
) {

    createTree(-13, z);

    createTree(13, z + 4);
}


// ================================
// PLAYER
// ================================

let player = null;

let mixer = null;

let actions = [];

let activeAction = null;

const loader =
    new GLTFLoader();


loader.load(
    "assets/character.glb",

    (gltf) => {

        console.log(
            "Character loaded!"
        );

        console.log(
            "Animations:",
            gltf.animations.map(
                animation =>
                    animation.name
            )
        );


        player =
            gltf.scene;


        player.position.set(
            0,
            0,
            25
        );


        player.scale.set(
            1,
            1,
            1
        );


        player.traverse(
            object => {

                if (
                    object.isMesh
                ) {

                    object.castShadow =
                        true;

                    object.receiveShadow =
                        true;

                }

            }
        );


        scene.add(player);


        // ==========================
        // ANIMATION SYSTEM
        // ==========================

        mixer =
            new THREE.AnimationMixer(
                player
            );


        gltf.animations.forEach(
            clip => {

                const action =
                    mixer.clipAction(
                        clip
                    );

                actions.push({
                    name: clip.name,
                    action
                });

            }
        );


        playAnimation(
            findAnimation([
                "idle",
                "standing",
                "breathing"
            ])
        );

    },

    (progress) => {

        if (
            progress.total
        ) {

            const percent =
                (
                    progress.loaded /
                    progress.total
                ) * 100;

            console.log(
                `Character: ${percent.toFixed(0)}%`
            );

        }

    },

    (error) => {

        console.error(
            "Character loading failed:",
            error
        );

        showMessage(
            "⚠️ الشخصية غير موجودة. أضف assets/character.glb"
        );

    }
);


// ================================
// FIND ANIMATION
// ================================

function findAnimation(names) {

    if (
        actions.length === 0
    ) {

        return null;

    }


    for (
        const wanted of names
    ) {

        const found =
            actions.find(
                item =>
                    item.name
                    .toLowerCase()
                    .includes(
                        wanted
                    )
            );


        if (found) {

            return found.action;

        }

    }


    return actions[0].action;
}


// ================================
// PLAY ANIMATION
// ================================

function playAnimation(
    newAction
) {

    if (
        !newAction ||
        newAction === activeAction
    ) {

        return;

    }


    newAction
        .reset()
        .fadeIn(0.2)
        .play();


    if (
        activeAction
    ) {

        activeAction
            .fadeOut(0.2);

    }


    activeAction =
        newAction;
}


// ================================
// CONTROLS
// ================================

const keys = {};

window.addEventListener(
    "keydown",
    event => {

        keys[
            event.key.toLowerCase()
        ] = true;

    }
);


window.addEventListener(
    "keyup",
    event => {

        keys[
            event.key.toLowerCase()
        ] = false;

    }
);


// ================================
// GAME STATE
// ================================

let gameStarted = false;

let teacherFound = false;


// ================================
// START
// ================================

document
    .getElementById(
        "startButton"
    )
    .addEventListener(
        "click",
        () => {

            gameStarted = true;

            document
                .getElementById(
                    "startScreen"
                )
                .classList
                .add("hidden");

        }
    );


// ================================
// UPDATE
// ================================

const clock =
    new THREE.Clock();


function update() {

    const delta =
        clock.getDelta();


    if (mixer) {

        mixer.update(
            delta
        );

    }


    if (
        !player ||
        !gameStarted
    ) {

        return;

    }


    let forward = 0;

    let sideways = 0;


    if (
        keys["w"] ||
        keys["arrowup"]
    ) {

        forward = 1;

    }


    if (
        keys["s"] ||
        keys["arrowdown"]
    ) {

        forward = -1;

    }


    if (
        keys["a"] ||
        keys["arrowleft"]
    ) {

        sideways = 1;

    }


    if (
        keys["d"] ||
        keys["arrowright"]
    ) {

        sideways = -1;

    }


    const moving =
        forward !== 0 ||
        sideways !== 0;


    if (moving) {

        const direction =
            new THREE.Vector3(
                sideways,
                0,
                -forward
            );


        direction.normalize();


        const speed =
            keys["shift"]
                ? 7
                : 3.5;


        player.position.addScaledVector(
            direction,
            speed * delta
        );


        const targetRotation =
            Math.atan2(
                direction.x,
                direction.z
            );


        player.rotation.y =
            THREE.MathUtils.lerp(
                player.rotation.y,
                targetRotation,
                0.15
            );


        playAnimation(
            findAnimation([
                "walk",
                "walking",
                "run"
            ])
        );

    } else {

        playAnimation(
            findAnimation([
                "idle",
                "standing",
                "breathing"
            ])
        );

    }


    player.position.x =
        THREE.MathUtils.clamp(
            player.position.x,
            -5,
            5
        );


    player.position.z =
        THREE.MathUtils.clamp(
            player.position.z,
            -50,
            30
        );


    // ==========================
    // TEACHER AREA
    // ==========================

    const distance =
        player.position.distanceTo(
            new THREE.Vector3(
                0,
                0,
                -40
            )
        );


    if (
        distance < 7 &&
        !teacherFound
    ) {

        teacherFound = true;

        document
            .getElementById(
                "mission"
            )
            .textContent =
            "⭐ وصلت إلى المعلم!";

    }

}


// ================================
// CAMERA
// ================================

function updateCamera() {

    if (!player) {

        return;

    }


    const target =
        new THREE.Vector3(
            player.position.x,
            player.position.y + 5,
            player.position.z + 9
        );


    camera.position.lerp(
        target,
        0.08
    );


    camera.lookAt(
        player.position.x,
        player.position.y + 1.5,
        player.position.z
    );

}


// ================================
// MESSAGE
// ================================

function showMessage(
    text
) {

    const element =
        document.createElement(
            "div"
        );


    element.style.position =
        "fixed";

    element.style.left =
        "50%";

    element.style.top =
        "50%";

    element.style.transform =
        "translate(-50%, -50%)";

    element.style.zIndex =
        "999";

    element.style.background =
        "rgba(0,0,0,.85)";

    element.style.color =
        "white";

    element.style.padding =
        "25px 35px";

    element.style.borderRadius =
        "20px";

    element.style.fontSize =
        "22px";

    element.style.textAlign =
        "center";

    element.textContent =
        text;


    document.body.appendChild(
        element
    );

}


// ================================
// LOOP
// ================================

function animate() {

    requestAnimationFrame(
        animate
    );


    update();

    updateCamera();


    renderer.render(
        scene,
        camera
    );

}


animate();


// ================================
// RESIZE
// ================================

window.addEventListener(
    "resize",
    () => {

        camera.aspect =
            window.innerWidth /
            window.innerHeight;


        camera.updateProjectionMatrix();


        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

    }
);
