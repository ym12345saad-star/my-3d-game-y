import * as THREE from "three";

import {
    GLTFLoader
} from "three/addons/loaders/GLTFLoader.js";


// =====================================================
// إعداد اللعبة
// =====================================================

const game = document.getElementById("game");


// =====================================================
// Scene
// =====================================================

const scene = new THREE.Scene();

scene.background =
    new THREE.Color(0x8ed6ff);


// =====================================================
// Camera
// =====================================================

const camera =
    new THREE.PerspectiveCamera(
        60,
        window.innerWidth /
        window.innerHeight,
        0.1,
        1000
    );


// =====================================================
// Renderer
// =====================================================

const renderer =
    new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance"
    });


renderer.setSize(
    window.innerWidth,
    window.innerHeight
);


renderer.setPixelRatio(
    Math.min(
        window.devicePixelRatio,
        2
    )
);


renderer.shadowMap.enabled = true;

renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;


game.appendChild(renderer.domElement);


// =====================================================
// إضاءة
// =====================================================

const hemisphere =
    new THREE.HemisphereLight(
        0xbfe8ff,
        0x52733f,
        2.2
    );

scene.add(hemisphere);


const sun =
    new THREE.DirectionalLight(
        0xffffff,
        3
    );


sun.position.set(
    20,
    35,
    15
);


sun.castShadow = true;


sun.shadow.mapSize.width = 2048;
sun.shadow.mapSize.height = 2048;


sun.shadow.camera.left = -50;
sun.shadow.camera.right = 50;
sun.shadow.camera.top = 50;
sun.shadow.camera.bottom = -50;


scene.add(sun);


// =====================================================
// الأرض
// =====================================================

const groundGeometry =
    new THREE.PlaneGeometry(
        150,
        150
    );


const groundMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x69a84f,
        roughness: 1
    });


const ground =
    new THREE.Mesh(
        groundGeometry,
        groundMaterial
    );


ground.rotation.x =
    -Math.PI / 2;


ground.receiveShadow = true;


scene.add(ground);


// =====================================================
// الطريق
// =====================================================

const roadGeometry =
    new THREE.PlaneGeometry(
        12,
        100
    );


const roadMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x555b60,
        roughness: 0.9
    });


const road =
    new THREE.Mesh(
        roadGeometry,
        roadMaterial
    );


road.rotation.x =
    -Math.PI / 2;


road.position.y =
    0.015;


scene.add(road);


// =====================================================
// أرصفة
// =====================================================

function createSidewalk(x) {

    const geometry =
        new THREE.BoxGeometry(
            2,
            0.25,
            100
        );


    const material =
        new THREE.MeshStandardMaterial({
            color: 0xbab7ad
        });


    const sidewalk =
        new THREE.Mesh(
            geometry,
            material
        );


    sidewalk.position.set(
        x,
        0.12,
        0
    );


    sidewalk.receiveShadow = true;

    sidewalk.castShadow = true;


    scene.add(sidewalk);
}


createSidewalk(-7);
createSidewalk(7);


// =====================================================
// الأشجار
// =====================================================

function createTree(x, z) {

    const tree =
        new THREE.Group();


    // الجذع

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


    // التاج

    const leaves =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                1.8,
                16,
                16
            ),

            new THREE.MeshStandardMaterial({
                color: 0x237a3b
            })
        );


    leaves.position.y = 3.7;

    leaves.castShadow = true;


    tree.add(leaves);


    tree.position.set(
        x,
        0,
        z
    );


    scene.add(tree);
}


for (
    let z = -45;
    z <= 45;
    z += 10
) {

    createTree(-13, z);

    createTree(13, z + 4);

}


// =====================================================
// مبنى المعلم
// =====================================================

function createTeacherBuilding() {

    const building =
        new THREE.Group();


    const body =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                12,
                5,
                7
            ),

            new THREE.MeshStandardMaterial({
                color: 0xe8d8bd
            })
        );


    body.position.y = 2.5;

    body.castShadow = true;

    body.receiveShadow = true;


    building.add(body);


    const roof =
        new THREE.Mesh(
            new THREE.ConeGeometry(
                8.5,
                3,
                4
            ),

            new THREE.MeshStandardMaterial({
                color: 0x8c4b35
            })
        );


    roof.position.y = 6.5;

    roof.rotation.y =
        Math.PI / 4;


    roof.castShadow = true;


    building.add(roof);


    building.position.set(
        0,
        0,
        -42
    );


    scene.add(building);
}


createTeacherBuilding();


// =====================================================
// اللاعب
// =====================================================

let player = null;

let mixer = null;

let animations = {};

let currentAnimation = null;


// =====================================================
// تحميل الشخصية
// =====================================================

const loader =
    new GLTFLoader();


/*
    مهم:

    سنضع ملف الشخصية لاحقًا هنا:

    assets/character.glb

    ويجب أن يكون GLB فيه:
    Idle
    Walk
    Run
*/

loader.load(

    "assets/character.glb",

    function (gltf) {

        player =
            gltf.scene;


        player.scale.set(
            1,
            1,
            1
        );


        player.position.set(
            0,
            0,
            25
        );


        player.traverse(
            function (object) {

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


        // Animation Mixer

        mixer =
            new THREE.AnimationMixer(
                player
            );


        gltf.animations.forEach(
            function (clip) {

                animations[
                    clip.name
                ] =
                    mixer.clipAction(
                        clip
                    );

            }
        );


        console.log(
            "Animations:",
            Object.keys(
                animations
            )
        );


        playAnimation(
            "Idle"
        );

    },

    undefined,

    function (error) {

        console.error(
            "تعذر تحميل الشخصية:",
            error
        );

    }

);


// =====================================================
// تشغيل الأنيميشن
// =====================================================

function findAnimation(name) {

    const names =
        Object.keys(
            animations
        );


    const exact =
        names.find(
            n =>
                n.toLowerCase()
                ===
                name.toLowerCase()
        );


    if (exact)
        return animations[exact];


    const partial =
        names.find(
            n =>
                n.toLowerCase()
                .includes(
                    name.toLowerCase()
                )
        );


    return partial
        ? animations[partial]
        : null;
}


function playAnimation(name) {

    if (!mixer)
        return;


    const action =
        findAnimation(name);


    if (!action) {

        console.warn(
            "Animation not found:",
            name
        );

        return;
    }


    if (
        currentAnimation === action
    )
        return;


    if (currentAnimation) {

        action
            .reset()
            .fadeIn(0.2);

        currentAnimation
            .fadeOut(0.2);

    } else {

        action
            .reset()
            .play();

    }


    action.play();


    currentAnimation =
        action;
}


// =====================================================
// حركة اللاعب
// =====================================================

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


const mobileKeys = {

    forward: false,
    back: false,
    left: false,
    right: false

};


document
    .querySelectorAll(
        "#mobileControls button"
    )
    .forEach(
        button => {

            const key =
                button.dataset.key;


            button.addEventListener(
                "pointerdown",
                () => {

                    mobileKeys[key] =
                        true;

                }
            );


            button.addEventListener(
                "pointerup",
                () => {

                    mobileKeys[key] =
                        false;

                }
            );


            button.addEventListener(
                "pointerleave",
                () => {

                    mobileKeys[key] =
                        false;

                }
            );

        }
    );


// =====================================================
// متغيرات اللعبة
// =====================================================

let gameStarted = false;

let teacherReached = false;


// =====================================================
// واجهة اللعبة
// =====================================================

const startScreen =
    document.getElementById(
        "startScreen"
    );


const hadithScreen =
    document.getElementById(
        "hadithScreen"
    );


const interaction =
    document.getElementById(
        "interaction"
    );


const mission =
    document.getElementById(
        "mission"
    );


const interactionTitle =
    document.getElementById(
        "interactionTitle"
    );


const interactionText =
    document.getElementById(
        "interactionText"
    );


const interactionButton =
    document.getElementById(
        "interactionButton"
    );


// =====================================================
// بدء اللعبة
// =====================================================

document
    .getElementById(
        "startButton"
    )
    .addEventListener(
        "click",
        () => {

            gameStarted = true;

            startScreen.classList.add(
                "hidden"
            );

        }
    );


// =====================================================
// التفاعل مع المعلم
// =====================================================

function showTeacherDialog() {

    interaction.classList.remove(
        "hidden"
    );


    interactionTitle.textContent =
        "👨‍🏫 المعلم";


    interactionText.textContent =
        "السلام عليكم يا بطل! هل أنت مستعد لتتعلم شيئًا جديدًا من القرآن؟";


    interactionButton.textContent =
        "نعم، أنا مستعد ⭐";

}


interactionButton.addEventListener(
    "click",
    () => {

        interaction.classList.add(
            "hidden"
        );


        mission.textContent =
            "أحسنت! لقد بدأت رحلة التعلم. ابقَ قريبًا من المعلم 📖";


        setTimeout(
            () => {

                hadithScreen.classList.remove(
                    "hidden"
                );

            },
            2500
        );

    }
);


// =====================================================
// تحديث الحركة
// =====================================================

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
        keys["arrowup"] ||
        mobileKeys.forward
    ) {

        forward += 1;

    }


    if (
        keys["s"] ||
        keys["arrowdown"] ||
        mobileKeys.back
    ) {

        forward -= 1;

    }


    if (
        keys["a"] ||
        keys["arrowleft"] ||
        mobileKeys.left
    ) {

        sideways += 1;

    }


    if (
        keys["d"] ||
        keys["arrowright"] ||
        mobileKeys.right
    ) {

        sideways -= 1;

    }


    const moving =
        forward !== 0 ||
        sideways !== 0;


    if (moving) {

        playAnimation(
            keys["shift"]
                ? "Run"
                : "Walk"
        );


        const speed =
            keys["shift"]
                ? 7
                : 3.5;


        const direction =
            new THREE.Vector3(
                sideways,
                0,
                -forward
            );


        direction.normalize();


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

    } else {

        playAnimation(
            "Idle"
        );

    }


    // حدود العالم

    player.position.x =
        THREE.MathUtils.clamp(
            player.position.x,
            -5,
            5
        );


    player.position.z =
        THREE.MathUtils.clamp(
            player.position.z,
            -48,
            30
        );


    // الوصول للمعلم

    const distance =
        player.position.distanceTo(
            new THREE.Vector3(
                0,
                0,
                -35
            )
        );


    if (
        distance < 7 &&
        !teacherReached
    ) {

        teacherReached = true;

        mission.textContent =
            "وصلت إلى المعلم! ⭐";


        showTeacherDialog();

    }

}


// =====================================================
// الكاميرا
// =====================================================

function updateCamera() {

    if (!player)
        return;


    const desiredPosition =
        new THREE.Vector3(
            player.position.x,
            player.position.y + 5.5,
            player.position.z + 9
        );


    camera.position.lerp(
        desiredPosition,
        0.08
    );


    const lookTarget =
        new THREE.Vector3(
            player.position.x,
            player.position.y + 1.4,
            player.position.z
        );


    camera.lookAt(
        lookTarget
    );

}


// =====================================================
// الحلقة الرئيسية
// =====================================================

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


camera.position.set(
    0,
    5,
    34
);


animate();


// =====================================================
// تغيير الحجم
// =====================================================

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
