import { Canvas, useFrame } from "@react-three/fiber"
import { useGLTF, Center } from "@react-three/drei"
import { Suspense, useRef, useMemo } from "react"
import * as THREE from "three"

// Auto-fits any model to a normalised size using bounding box — no per-frame Bounds overhead
function RotatingModel({ modelPath, color, isCenter }) {
    const { scene } = useGLTF(modelPath)
    const ref = useRef()

    const { cloned, fitScale } = useMemo(() => {
        if (!scene) return { cloned: null, fitScale: 1 }
        const clone = scene.clone()
        clone.traverse(child => {
            if (child.isMesh) {
                child.castShadow = false
                child.receiveShadow = false
                child.material = child.material.clone()
                if (color) child.material.color.set(new THREE.Color(color))
            }
        })
        // Compute bounding box once to auto-fit the model (replaces <Bounds> per-frame check)
        const box = new THREE.Box3().setFromObject(clone)
        const size = box.getSize(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z)
        const fitScale = maxDim > 0 ? 1.6 / maxDim : 1
        return { cloned: clone, fitScale }
    }, [scene, color])

    // Slow auto-rotation — only active when canvas is running
    useFrame(({ clock }) => {
        if (ref.current) ref.current.rotation.y = clock.elapsedTime * (isCenter ? 0.5 : 0.3)
    })

    if (!cloned) return null
    return (
        <group ref={ref} scale={fitScale}>
            <Center><primitive object={cloned} /></Center>
        </group>
    )
}

export default function ModelThumbnail({ modelPath, color, isCenter }) {
    return (
        <Canvas
            // Active slot: full quality + animation. Side slots: lower DPR, demand-only render
            frameloop={isCenter ? "always" : "demand"}
            camera={{ position: [0, 0.4, 3], fov: 42 }}
            gl={{
                antialias: true,
                alpha: true,      // transparent background
                powerPreference: "high-performance",
                depth: true,
                stencil: false,
            }}
            dpr={isCenter ? [1, 1.5] : [0.75, 1]}   // side thumbnails at lower DPR
            style={{
                width: "100%",
                height: "100%",
                display: "block",
                pointerEvents: "none",
            }}
        >
            {/* Offline 3-point lighting rig — zero network requests */}
            <hemisphereLight args={["#fff8f0", "#1a1008", 1.0]} />
            <directionalLight position={[3, 5, 3]} intensity={1.8} color="#fff5e8" />
            <directionalLight position={[-3, 2, -2]} intensity={0.5} color="#d0e8ff" />

            <Suspense fallback={null}>
                <RotatingModel modelPath={modelPath} color={color} isCenter={isCenter} />
            </Suspense>
        </Canvas>
    )
}
