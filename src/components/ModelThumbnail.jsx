import { Canvas, useFrame } from "@react-three/fiber"
import { useGLTF, Environment, Center, Bounds } from "@react-three/drei"
import { Suspense, useRef, useMemo } from "react"
import * as THREE from "three"

function RotatingModel({ modelPath, color }) {
    const { scene } = useGLTF(modelPath)
    const ref = useRef()

    const cloned = useMemo(() => {
        if (!scene) return null
        const clone = scene.clone()
        clone.traverse(child => {
            if (child.isMesh) {
                child.castShadow = false
                child.receiveShadow = false
                child.material = child.material.clone()
                if (color) child.material.color.set(new THREE.Color(color))
            }
        })
        return clone
    }, [scene, color])

    useFrame(({ clock }) => {
        if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.5
    })

    if (!cloned) return null
    return (
        <group ref={ref}>
            <Center>
                <primitive object={cloned} />
            </Center>
        </group>
    )
}

export default function ModelThumbnail({ modelPath, color }) {
    return (
        <Canvas
            camera={{ fov: 42 }}
            gl={{
                antialias: true,
                alpha: true,   // transparent — no black background
                powerPreference: "high-performance",
            }}
            dpr={[1, 1.5]}
            style={{
                width: "100%",
                height: "100%",
                display: "block",
                pointerEvents: "none",    // parent handles clicks
            }}
        >
            <ambientLight intensity={1.6} />
            <directionalLight position={[3, 5, 3]} intensity={1.8} />
            <directionalLight position={[-3, 2, -2]} intensity={0.5} color="#ffe8cc" />
            <Environment preset="city" />

            <Suspense fallback={null}>
                <Bounds fit clip observe margin={1.25}>
                    <RotatingModel modelPath={modelPath} color={color} />
                </Bounds>
            </Suspense>
        </Canvas>
    )
}
