<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue';
import * as THREE from 'three';
import { OrbitControls, STLLoader } from 'three-stdlib';
import { isDark } from '../theme';

/**
 * three.js viewer for an .stl file with orbit controls. `label` becomes the canvas's
 * accessible name. Emits `loaded` / `error` so the parent can show a status overlay.
 */
const props = defineProps<{ src: string; label: string }>();
const emit = defineEmits<{ loaded: []; error: [] }>();

// Mirrors --paper-2 and the --orange / --mustard tokens in style.css
const PALETTE = {
    light: { background: 0xe8e2d2, model: 0xd4572a },
    dark: { background: 0x1f2428, model: 0xf2b84b },
};

const container = useTemplateRef<HTMLDivElement>('container');

let renderer: THREE.WebGLRenderer;
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let controls: OrbitControls;
let animationId = 0;
let mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | null = null;
let resizeObserver: ResizeObserver | null = null;

function colors() {
    return isDark.value ? PALETTE.dark : PALETTE.light;
}

function initScene(el: HTMLDivElement) {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(colors().background);

    camera = new THREE.PerspectiveCamera(60, 1, 0.1, 2000);
    camera.position.set(80, 80, 80);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', props.label);
    el.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    const directional = new THREE.DirectionalLight(0xffffff, 1.1);
    directional.position.set(5, 8, 5);
    scene.add(new THREE.AmbientLight(0xffffff, 0.6), directional);

    resize();
}

function applyTheme() {
    if (!scene) return;
    const c = colors();
    (scene.background as THREE.Color).setHex(c.background);
    mesh?.material.color.setHex(c.model);
}

function disposeMesh() {
    if (!mesh) return;
    scene.remove(mesh);
    mesh.geometry.dispose();
    mesh.material.dispose();
    mesh = null;
}

function loadModel(src: string) {
    new STLLoader().load(
        src,
        (geometry) => {
            disposeMesh();
            geometry.center();
            const material = new THREE.MeshStandardMaterial({ color: colors().model, metalness: 0.05, roughness: 0.75 });
            mesh = new THREE.Mesh(geometry, material);
            scene.add(mesh);
            emit('loaded');
        },
        undefined,
        (error) => {
            console.error('Failed to load STL:', error);
            emit('error');
        },
    );
}

function animate() {
    animationId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

function resize() {
    const el = container.value;
    if (!el || !renderer) return;
    camera.aspect = el.clientWidth / el.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(el.clientWidth, el.clientHeight);
}

onMounted(() => {
    if (!container.value) return;
    initScene(container.value);
    loadModel(props.src);
    animate();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container.value);
});

onUnmounted(() => {
    cancelAnimationFrame(animationId);
    resizeObserver?.disconnect();
    disposeMesh();
    controls?.dispose();
    renderer?.dispose();
});

watch(() => props.src, loadModel);
watch(isDark, applyTheme);
</script>

<template>
    <div ref="container" class="relative size-full overflow-hidden [&_canvas]:block"></div>
</template>
