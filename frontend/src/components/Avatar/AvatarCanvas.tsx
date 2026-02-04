import { useRef, useEffect } from 'react';
import * as THREE from 'three';

export default function AvatarCanvas() {
    const containerRef = useRef<HTMLDivElement>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        // Initialize Three.js scene
        const container = containerRef.current;
        const width = 400;
        const height = 500;

        // Scene
        const scene = new THREE.Scene();
        scene.background = null; // Transparent background
        sceneRef.current = scene;

        // Camera
        const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
        camera.position.set(0, 1.2, 2.5);
        camera.lookAt(0, 1, 0);
        cameraRef.current = camera;

        // Renderer
        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(0.5, 1.5, 1);
        scene.add(directionalLight);

        // Rim light for dramatic effect
        const rimLight = new THREE.DirectionalLight(0x6366f1, 0.5);
        rimLight.position.set(-1, 0, -1);
        scene.add(rimLight);

        // Placeholder avatar (will be replaced with VRM)
        const geometry = new THREE.CapsuleGeometry(0.3, 0.8, 8, 16);
        const material = new THREE.MeshStandardMaterial({
            color: 0x6366f1,
            emissive: 0x2a2a6a,
            metalness: 0.3,
            roughness: 0.7
        });
        const placeholder = new THREE.Mesh(geometry, material);
        placeholder.position.y = 1;
        scene.add(placeholder);

        // Face placeholder
        const faceGeo = new THREE.SphereGeometry(0.25, 16, 16);
        const faceMat = new THREE.MeshStandardMaterial({
            color: 0x818cf8,
            emissive: 0x3a3a8a
        });
        const face = new THREE.Mesh(faceGeo, faceMat);
        face.position.set(0, 1.5, 0.05);
        scene.add(face);

        // Eyes
        const eyeGeo = new THREE.SphereGeometry(0.03, 8, 8);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.08, 1.55, 0.22);
        scene.add(leftEye);

        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.08, 1.55, 0.22);
        scene.add(rightEye);

        // Animation loop
        let animationId: number;
        const clock = new THREE.Clock();

        const animate = () => {
            animationId = requestAnimationFrame(animate);

            const time = clock.getElapsedTime();

            // Idle bobbing animation
            placeholder.position.y = 1 + Math.sin(time * 2) * 0.02;
            face.position.y = 1.5 + Math.sin(time * 2) * 0.02;
            leftEye.position.y = 1.55 + Math.sin(time * 2) * 0.02;
            rightEye.position.y = 1.55 + Math.sin(time * 2) * 0.02;

            // Blinking (every ~3 seconds)
            const blinkPhase = (time % 3) / 3;
            if (blinkPhase > 0.95) {
                leftEye.scale.y = 0.1;
                rightEye.scale.y = 0.1;
            } else {
                leftEye.scale.y = 1;
                rightEye.scale.y = 1;
            }

            renderer.render(scene, camera);
        };

        animate();

        // Cleanup
        return () => {
            cancelAnimationFrame(animationId);
            renderer.dispose();
            container.removeChild(renderer.domElement);
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="relative"
            style={{ width: 400, height: 500 }}
        >
            {/* Loading overlay - shown until VRM loads */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0">
                <div className="text-center">
                    <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mb-2" />
                    <p className="text-sm text-gray-400">Loading avatar...</p>
                </div>
            </div>
        </div>
    );
}
