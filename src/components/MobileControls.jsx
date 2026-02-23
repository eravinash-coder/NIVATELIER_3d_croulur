import React, { useState, useRef, useEffect } from "react"
import { useGallery } from "../useGallery"

export default function MobileControls() {
    const { setJoystickData } = useGallery()
    const [active, setActive] = useState(false)
    const [pos, setPos] = useState({ x: 0, y: 0 })
    const baseRef = useRef(null)

    const handleStart = (e) => {
        setActive(true)
        handleMove(e)
    }

    const handleEnd = () => {
        setActive(false)
        setPos({ x: 0, y: 0 })
        setJoystickData({ x: 0, y: 0 })
    }

    const handleMove = (e) => {
        if (!active && e.type !== 'touchstart') return

        const touch = e.touches ? e.touches[0] : e
        const base = baseRef.current.getBoundingClientRect()
        const centerX = base.left + base.width / 2
        const centerY = base.top + base.height / 2

        let dx = touch.clientX - centerX
        let dy = touch.clientY - centerY

        const distance = Math.sqrt(dx * dx + dy * dy)
        const maxRadius = base.width / 2

        if (distance > maxRadius) {
            dx *= maxRadius / distance
            dy *= maxRadius / distance
        }

        setPos({ x: dx, y: dy })
        // Normalize to -1 to 1
        setJoystickData({ x: dx / maxRadius, y: dy / maxRadius })
    }

    useEffect(() => {
        if (active) {
            window.addEventListener('touchmove', handleMove, { passive: false })
            window.addEventListener('touchend', handleEnd)
            return () => {
                window.removeEventListener('touchmove', handleMove)
                window.removeEventListener('touchend', handleEnd)
            }
        }
    }, [active])

    // Only show on touch devices
    const [isTouch, setIsTouch] = useState(false)
    useEffect(() => {
        setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0)
    }, [])

    if (!isTouch) return null

    return (
        <div
            ref={baseRef}
            onTouchStart={handleStart}
            style={{
                position: "fixed",
                bottom: "60px",
                left: "60px",
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                background: "rgba(200, 160, 64, 0.05)",
                border: "1px solid rgba(200, 160, 64, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 100,
                touchAction: "none",
                backdropFilter: "blur(4px)"
            }}
        >
            <div
                style={{
                    width: "50px",
                    height: "50px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #C8A040, #8B6914)",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.3)",
                    transform: `translate(${pos.x}px, ${pos.y}px)`,
                    transition: active ? "none" : "transform 0.2s ease-out"
                }}
            />
            {/* Decorative center point */}
            <div style={{
                position: "absolute",
                width: "4px",
                height: "4px",
                borderRadius: "50%",
                background: "rgba(200, 160, 64, 0.5)"
            }} />
        </div>
    )
}
