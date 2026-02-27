// Gallery.jsx
import { Canvas } from "@react-three/fiber"
import { Suspense, useRef, useState, useEffect, useMemo } from "react"
import * as THREE from "three"
import { useNavigate } from "react-router-dom"
import { useProgress, Html } from "@react-three/drei"
import Player from "./Player"
import WallFrame from "./WallFrame"
import { GalleryProvider } from "./GalleryContext"
import { useGallery } from "./useGallery"
import MobileControls from "./components/MobileControls"

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div style={{
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        fontFamily: "'Inter', sans-serif",
      }}>
        <div style={{ color: "#FFF", fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", marginBottom: 24, fontWeight: 600 }}>
          Processing
        </div>
        <div style={{ width: "120px", height: "1px", background: "rgba(255,255,255,0.1)", position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: progress + "%", background: "#FFF", transition: "width 0.3s ease" }} />
        </div>
        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "9px", letterSpacing: "0.15em", marginTop: 12, fontFamily: "monospace" }}>
          {Math.round(progress)}%
        </div>
      </div>
    </Html>
  )
}

const FRAMES = [
  { id: 1, position: [-7.4, 2.5, -4], rotation: [0, Math.PI / 2, 0] },
  { id: 2, position: [7.4, 2.5, -14], rotation: [0, -Math.PI / 2, 0] },
  { id: 3, position: [-7.4, 2.5, -24], rotation: [0, Math.PI / 2, 0] },
  { id: 4, position: [7.4, 2.5, -34], rotation: [0, -Math.PI / 2, 0] },
  { id: 5, position: [-7.4, 2.5, -44], rotation: [0, Math.PI / 2, 0] },
  { id: 6, position: [7.4, 2.5, -54], rotation: [0, -Math.PI / 2, 0] },
  { id: 7, position: [-7.4, 2.5, -64], rotation: [0, Math.PI / 2, 0] },
  { id: 8, position: [7.4, 2.5, -74], rotation: [0, -Math.PI / 2, 0] },
  { id: 9, position: [-7.4, 2.5, -84], rotation: [0, Math.PI / 2, 0] },
  { id: 10, position: [7.4, 2.5, -94], rotation: [0, -Math.PI / 2, 0] },
]

// Corridor: from z=8 (entrance) to z=-104 (back)
// Center z = (8 + -104) / 2 = -48, length = 112
const CZ = -48   // center z of corridor
const CL = 112   // corridor length

function FocusOverlay() {
  const { focusedFrame } = useGallery()
  const navigate = useNavigate()
  if (!focusedFrame) return null
  return (
    <div style={{
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 10,
      fontFamily: "'Georgia', serif",
    }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.55) 100%)",
      }} />
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, padding: "40px 60px",
        background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)",
        display: "flex", alignItems: "flex-end", justifyContent: "space-between",
        pointerEvents: "all",
      }}>
        <div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", letterSpacing: "0.3em", textTransform: "uppercase", marginBottom: 8 }}>
            No. {String(focusedFrame.id).padStart(2, "0")}
          </div>
          <div style={{ color: "#F5F0E8", fontSize: "28px", fontWeight: 300, marginBottom: 6 }}>
            Artwork {focusedFrame.id}
          </div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px" }}>Gallery Collection · 2024</div>
        </div>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <span style={{ color: "rgba(255,255,255,0.25)", fontSize: "11px", letterSpacing: "0.2em", textTransform: "uppercase" }}>
            Walk away to continue
          </span>
          <button
            onClick={() => navigate(`/product/${focusedFrame.id}`)}
            style={{
              background: "transparent", border: "1px solid rgba(200,160,64,0.7)",
              color: "#C8A040", padding: "12px 28px", fontSize: "12px",
              letterSpacing: "0.2em", textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit",
            }}
            onMouseEnter={e => e.target.style.background = "rgba(200,160,64,0.12)"}
            onMouseLeave={e => e.target.style.background = "transparent"}
          >View Piece →</button>
        </div>
      </div>
    </div>
  )
}

// ── Procedural Marble Tile Floor ─────────────────────────────────────────────
function TiledFloor() {
  const meshRef = useRef()

  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTileSize: { value: 2.0 },
      uGrout: { value: 0.04 },
      uColorA: { value: new THREE.Color("#d8d0c0") },
      uColorB: { value: new THREE.Color("#c8bfb0") },
      uGroutColor: { value: new THREE.Color("#3e3a36") },
    },
    vertexShader: `
      varying vec2 vWorldXZ;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldXZ = wp.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTileSize;
      uniform float uGrout;
      uniform vec3  uColorA;
      uniform vec3  uColorB;
      uniform vec3  uGroutColor;
      varying vec2  vWorldXZ;

      float rand(vec2 co) {
        return fract(sin(dot(co, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec2  cell  = floor(vWorldXZ / uTileSize);
        vec2  local = fract(vWorldXZ / uTileSize);
        float g     = uGrout / uTileSize;
        bool  grout = local.x < g || local.x > 1.0 - g
                   || local.y < g || local.y > 1.0 - g;

        float checker = mod(cell.x + cell.y, 2.0);
        float noise   = rand(cell) * 0.05;
        vec3  tile    = mix(uColorA, uColorB, checker);

        // subtle centre-brighten (marble polish)
        float vein = 1.0 - smoothstep(0.0, 0.5, length(local - 0.5)) * 0.10;
        tile *= vein + noise;

        // faint specular strip
        float gloss = pow(max(0.0, 1.0 - abs(local.y - 0.5) * 2.0), 10.0) * 0.14;
        tile += gloss;

        gl_FragColor = vec4(grout ? uGroutColor : tile, 1.0);
      }
    `,
  }), [])

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, CZ]} receiveShadow material={material}>
      <planeGeometry args={[16, CL, 64, 64]} />
    </mesh>
  )
}

function GalleryScene() {
  const playerRef = useRef()

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      performance={{ min: 0.5 }}
      camera={{ position: [0, 5, -2], fov: 60 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        stencil: false,
        depth: true
      }}
      style={{ height: "100vh", background: "#1A1410" }}
    >
      {/* LIGHTS - Reduced for performance */}
      <ambientLight intensity={1.5} />
      <hemisphereLight args={["#FFF5E4", "#2A1A08", 1.5]} />
      {Array.from({ length: 6 }, (_, i) => (
        <pointLight
          key={i}
          position={[0, 8, 8 - (i * 22)]}
          intensity={2.5}
          distance={45}
          color="#FFF8F0"
          decay={1.5}
        />
      ))}
      {/* WallFrame internal lights handle the highlights */}

      {/* TILED FLOOR — procedural marble shader */}
      <TiledFloor />

      {/* CEILING */}
      <mesh position={[0, 9, CZ]}>
        <boxGeometry args={[16, 0.4, CL]} />
        <meshStandardMaterial color="#EEEAE2" roughness={1} />
      </mesh>

      {/* LEFT WALL */}
      <mesh position={[-8, 4.5, CZ]}>
        <boxGeometry args={[0.4, 9, CL]} />
        <meshStandardMaterial color="#E8E2D6" roughness={0.9} />
      </mesh>

      {/* RIGHT WALL */}
      <mesh position={[8, 4.5, CZ]}>
        <boxGeometry args={[0.4, 9, CL]} />
        <meshStandardMaterial color="#E8E2D6" roughness={0.9} />
      </mesh>

      {/* BACK WALL */}
      <mesh position={[0, 4.5, -104]}>
        <boxGeometry args={[16, 9, 0.4]} />
        <meshStandardMaterial color="#E0DAD0" roughness={0.9} />
      </mesh>

      {/* ENTRANCE WALL */}
      <mesh position={[0, 4.5, 8]}>
        <boxGeometry args={[16, 9, 0.4]} />
        <meshStandardMaterial color="#E0DAD0" roughness={0.9} />
      </mesh>

      {/* Ceiling light strips */}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[0, 8.8, -(i * 10) - 2]}>
          <boxGeometry args={[0.25, 0.05, 5]} />
          <meshStandardMaterial emissive="#FFFDE0" emissiveIntensity={2} color="#FFFDE0" />
        </mesh>
      ))}

      <Suspense fallback={<Loader />}>
        {/* FRAMES */}
        {FRAMES.map(f => (
          <WallFrame key={f.id} id={f.id} position={f.position} rotation={f.rotation} playerRef={playerRef} />
        ))}
        {/* PLAYER */}
        <Player ref={playerRef} position={[0, 0, -2]} />
      </Suspense>
    </Canvas>
  )
}

export default function Gallery() {
  const [isTouch, setIsTouch] = useState(false)

  useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0)
  }, [])

  return (
    <GalleryProvider>
      <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden" }}>
        <GalleryScene />

        {!isTouch && (
          <div style={{
            position: "fixed", top: 28, left: 32, zIndex: 10,
            color: "rgba(255,255,255,0.35)", fontSize: "11px",
            letterSpacing: "0.22em", textTransform: "uppercase",
            fontFamily: "'Georgia', serif", lineHeight: 2, pointerEvents: "none",
          }}>
            <div>W A S D</div>
            <div style={{ fontSize: "10px", opacity: 0.6 }}>to move</div>
          </div>
        )}

        <MobileControls />
        <FocusOverlay />
      </div>
      <style>{`* { box-sizing: border-box; margin: 0; padding: 0; } body { overflow: hidden; }`}</style>
    </GalleryProvider>
  )
}