import React, { useRef, useEffect, useState, useMemo, useCallback } from "react"
import { useGLTF, Float, ContactShadows, PerspectiveCamera, Center } from "@react-three/drei"
import { useFrame, useThree } from "@react-three/fiber"
import gsap from "gsap"
import * as THREE from "three"

// Component for an individual Model
function ModelItem({ modelPath, active, targetScale, targetOffset, targetRotation, color, onLoaded }) {
    const { scene } = useGLTF(modelPath)
    const groupRef = useRef()
    const [visible, setVisible] = useState(active)
    const [isLoaded, setIsLoaded] = useState(false)

    // Clone scene to avoid shared state
    const clonedScene = useMemo(() => {
        if (!scene) return null
        const clone = scene.clone()
        clone.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true
                child.receiveShadow = true
                child.material = child.material.clone()
            }
        })
        return clone
    }, [scene])

    useEffect(() => {
        if (clonedScene && !isLoaded) {
            setIsLoaded(true)
            onLoaded?.()
        }
    }, [clonedScene, isLoaded, onLoaded])

    // Handle color updates
    useEffect(() => {
        if (clonedScene && active && color) {
            clonedScene.traverse((child) => {
                if (child.isMesh && child.material.color) {
                    gsap.to(child.material.color, {
                        r: new THREE.Color(color).r,
                        g: new THREE.Color(color).g,
                        b: new THREE.Color(color).b,
                        duration: 1,
                        ease: "power2.inOut"
                    })
                }
            })
        }
    }, [color, active, clonedScene])

    useEffect(() => {
        if (!groupRef.current || !clonedScene) return

        if (active) {
            // Start from BOTTOM-RIGHT
            gsap.set(groupRef.current.position, { x: 8, y: -6, z: 0 })
            gsap.set(groupRef.current.scale, { x: 0, y: 0, z: 0 })

            setVisible(true)

            // Animate in
            gsap.to(groupRef.current.position, {
                x: 0,
                y: targetOffset,
                z: 0,
                duration: 1.4,
                ease: "power3.out"
            })
            gsap.to(groupRef.current.scale, {
                x: targetScale[0], y: targetScale[1], z: targetScale[2],
                duration: 1.4,
                ease: "power2.out"
            })
            gsap.to(groupRef.current.rotation, {
                x: targetRotation[0],
                y: targetRotation[1],
                z: targetRotation[2],
                duration: 1.4,
                ease: "power3.out"
            })
        } else if (visible) {
            // Exit to BOTTOM-LEFT
            gsap.to(groupRef.current.position, {
                x: -8,
                y: -6,
                duration: 1,
                ease: "power3.in",
                onComplete: () => setVisible(false)
            })
            gsap.to(groupRef.current.scale, {
                x: 0, y: 0, z: 0,
                duration: 1
            })
        }
    }, [active, targetScale, targetOffset, targetRotation, clonedScene])

    if (!clonedScene) return null

    return (
        <group ref={groupRef} visible={visible}>
            <Center top>
                <primitive object={clonedScene} />
            </Center>
        </group>
    )
}

// Drag-to-rotate wrapper
function DraggableGroup({ children, arrived, variantIndex }) {
    const groupRef = useRef()
    const isDragging = useRef(false)
    const lastPointer = useRef({ x: 0, y: 0 })
    const velocity = useRef({ x: 0, y: 0 })
    const currentRotation = useRef({ x: 0, y: 0 })
    const { gl } = useThree()

    // ── ROTATION RESET when variant changes ─────────────────────────────
    useEffect(() => {
        // Snap rotation refs back to zero — new model arrives at default pose
        currentRotation.current = { x: 0, y: 0 }
        velocity.current = { x: 0, y: 0 }
        isDragging.current = false
        if (groupRef.current) {
            groupRef.current.rotation.x = 0
            groupRef.current.rotation.y = 0
        }
    }, [variantIndex])

    useEffect(() => {
        const canvas = gl.domElement

        const onPointerDown = (e) => {
            isDragging.current = true
            lastPointer.current = { x: e.clientX, y: e.clientY }
            velocity.current = { x: 0, y: 0 }
            canvas.style.cursor = "grabbing"
        }

        const onPointerMove = (e) => {
            if (!isDragging.current) return
            const dx = e.clientX - lastPointer.current.x
            const dy = e.clientY - lastPointer.current.y
            velocity.current = { x: dy * 0.008, y: dx * 0.008 }
            currentRotation.current.x += dy * 0.008
            currentRotation.current.y += dx * 0.008
            lastPointer.current = { x: e.clientX, y: e.clientY }
        }

        const onPointerUp = () => {
            isDragging.current = false
            canvas.style.cursor = "grab"
        }

        // Touch support
        const onTouchStart = (e) => {
            isDragging.current = true
            lastPointer.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
            velocity.current = { x: 0, y: 0 }
        }

        const onTouchMove = (e) => {
            if (!isDragging.current) return
            const dx = e.touches[0].clientX - lastPointer.current.x
            const dy = e.touches[0].clientY - lastPointer.current.y
            velocity.current = { x: dy * 0.008, y: dx * 0.008 }
            currentRotation.current.x += dy * 0.008
            currentRotation.current.y += dx * 0.008
            lastPointer.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
        }

        const onTouchEnd = () => { isDragging.current = false }

        canvas.addEventListener("pointerdown", onPointerDown)
        canvas.addEventListener("pointermove", onPointerMove)
        canvas.addEventListener("pointerup", onPointerUp)
        canvas.addEventListener("pointerleave", onPointerUp)
        canvas.addEventListener("touchstart", onTouchStart, { passive: true })
        canvas.addEventListener("touchmove", onTouchMove, { passive: true })
        canvas.addEventListener("touchend", onTouchEnd)

        canvas.style.cursor = "grab"

        return () => {
            canvas.removeEventListener("pointerdown", onPointerDown)
            canvas.removeEventListener("pointermove", onPointerMove)
            canvas.removeEventListener("pointerup", onPointerUp)
            canvas.removeEventListener("pointerleave", onPointerUp)
            canvas.removeEventListener("touchstart", onTouchStart)
            canvas.removeEventListener("touchmove", onTouchMove)
            canvas.removeEventListener("touchend", onTouchEnd)
        }
    }, [gl])

    useFrame(() => {
        if (!groupRef.current) return

        if (!isDragging.current) {
            // Inertia: gradually slow down
            velocity.current.x *= 0.92
            velocity.current.y *= 0.92
            currentRotation.current.x += velocity.current.x
            currentRotation.current.y += velocity.current.y

            // Auto-rotate slowly when not dragging (only after arrival)
            if (arrived && Math.abs(velocity.current.y) < 0.001) {
                currentRotation.current.y += 0.003
            }
        }

        groupRef.current.rotation.x = currentRotation.current.x
        groupRef.current.rotation.y = currentRotation.current.y
    })

    return <group ref={groupRef}>{children}</group>
}

export default function ChairExperience({ product, variantIndex, colorIndex, onArrival, onModelLoad }) {
    const [arrived, setArrived] = useState(false)
    const [modelsLoadedCount, setModelsLoadedCount] = useState(0)

    const currentVariant = product.variants[variantIndex]
    const currentColor = currentVariant?.colors[colorIndex]

    // Track when all models are loaded
    useEffect(() => {
        if (modelsLoadedCount === product.variants.length) {
            onModelLoad?.()
        }
    }, [modelsLoadedCount, product.variants.length, onModelLoad])

    const handleModelLoaded = () => {
        setModelsLoadedCount(prev => prev + 1)
    }

    // Phase 1: Entry Animation — trigger arrival after a short delay
    useEffect(() => {
        const timer = setTimeout(() => {
            setArrived(true)
            onArrival?.()
        }, 1800)
        return () => clearTimeout(timer)
    }, [onArrival])

    return (
        <>
            <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={35} />
            {/* Offline 3-point lighting — no HDR download, works offline */}
            <hemisphereLight args={["#fff8f0", "#2a1a08", 0.8]} />
            <directionalLight position={[5, 8, 5]} intensity={2.0} color="#fff5e8" castShadow
                shadow-mapSize-width={512} shadow-mapSize-height={512}
                shadow-camera-near={0.5} shadow-camera-far={50}
            />
            <directionalLight position={[-4, 3, -4]} intensity={0.5} color="#d0e8ff" />
            <ambientLight intensity={0.3} />

            {/* DRAGGABLE 360° ROTATION WRAPPER */}
            <DraggableGroup arrived={arrived} variantIndex={variantIndex}>
                <Float speed={arrived ? 1.5 : 0} rotationIntensity={0} floatIntensity={0.3}>
                    {product.variants.map((v, i) => (
                        <ModelItem
                            key={i}
                            modelPath={v.model}
                            active={variantIndex === i}
                            targetScale={v.scale}
                            targetOffset={v.offset}
                            targetRotation={v.rotation}
                            color={variantIndex === i ? currentColor?.hex : "#ffffff"}
                            onLoaded={handleModelLoaded}
                        />
                    ))}
                </Float>
            </DraggableGroup>

            <ContactShadows
                position={[0, -2, 0]}
                opacity={0.32}
                scale={14}
                blur={2.0}
                far={4}
                frames={1}      /* render shadow once (baked), not every frame */
            />
        </>
    )
}

// Kick off all 5 model downloads immediately at module load time
// so they're ready before the user even lands on the product page
import products from "../products"
products[0]?.variants.forEach(v => useGLTF.preload(v.model))
