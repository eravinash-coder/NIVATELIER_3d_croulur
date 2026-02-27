import React, { useState, useEffect, useRef, useCallback, Suspense } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Canvas } from "@react-three/fiber"
import products from "./products"
import ChairExperience from "./components/ChairExperience"
import ModelThumbnail from "./components/ModelThumbnail"
import { Html, useProgress } from "@react-three/drei"
import gsap from "gsap"

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div style={{
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        fontFamily: "'Inter', sans-serif",
      }}>
        <div style={{ color: "#000", fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", marginBottom: 24, fontWeight: 600 }}>
          Processing
        </div>
        <div style={{ width: "120px", height: "1px", background: "rgba(0,0,0,0.1)", position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: progress + "%", background: "#000", transition: "width 0.3s ease" }} />
        </div>
        <div style={{ color: "rgba(0,0,0,0.4)", fontSize: "9px", letterSpacing: "0.15em", marginTop: 12, fontFamily: "monospace" }}>
          {Math.round(progress)}%
        </div>
      </div>
    </Html>
  )
}

export default function Products() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [variantIndex, setVariantIndex] = useState(0)
  const [colorIndex, setColorIndex] = useState(0)
  const [uiVisible, setUiVisible] = useState(false)
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [thumbsMounted, setThumbsMounted] = useState(false)
  const product = products.find(p => p.id === Number(id))
  const uiRefs = useRef([])

  const tourTimeline = useRef(null)
  const lastActivity = useRef(Date.now())
  const inactivityCheck = useRef(null)
  const isTourPlaying = useRef(false)

  useEffect(() => {
    const handleActivity = () => {
      lastActivity.current = Date.now()
      if (tourTimeline.current) {
        tourTimeline.current.kill()
        tourTimeline.current = null
        isTourPlaying.current = false
      }
    }
    window.addEventListener("mousemove", handleActivity)
    window.addEventListener("mousedown", handleActivity)
    window.addEventListener("keydown", handleActivity)

    inactivityCheck.current = setInterval(() => {
      const idleTime = Date.now() - lastActivity.current
      if (idleTime > 5000 && !isTourPlaying.current && uiVisible && modelsLoaded) {
        startGalleryTour()
      }
    }, 1000)

    return () => {
      window.removeEventListener("mousemove", handleActivity)
      window.removeEventListener("mousedown", handleActivity)
      window.removeEventListener("keydown", handleActivity)
      if (inactivityCheck.current) clearInterval(inactivityCheck.current)
      if (tourTimeline.current) tourTimeline.current.kill()
    }
  }, [uiVisible, modelsLoaded])

  useEffect(() => {
    if (isTourPlaying.current) return
    setColorIndex(0)
  }, [variantIndex])

  const startGalleryTour = useCallback(() => {
    if (!product || isTourPlaying.current) return
    if (tourTimeline.current) tourTimeline.current.kill()
    isTourPlaying.current = true
    const modelPause = 2.0
    const colorPause = 1.2
    tourTimeline.current = gsap.timeline({
      onComplete: () => {
        gsap.delayedCall(2, () => {
          if (isTourPlaying.current) {
            setVariantIndex(0)
            setColorIndex(0)
            isTourPlaying.current = false
            tourTimeline.current = null
          }
        })
      }
    })
    product.variants.forEach((v, vIdx) => {
      v.colors.forEach((c, cIdx) => {
        if (vIdx === 0 && cIdx === 0) return
        const isNewModel = cIdx === 0
        const duration = isNewModel ? modelPause : colorPause
        tourTimeline.current.call(() => {
          setVariantIndex(vIdx)
          setColorIndex(cIdx)
        }).to({}, { duration })
      })
    })
  }, [product])

  const handleModelLoad = useCallback(() => { setModelsLoaded(true) }, [])

  const handleArrival = useCallback(() => {
    setUiVisible(true)
    gsap.fromTo(uiRefs.current.filter(Boolean),
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: "power3.out" }
    )
    // Stagger thumbnail WebGL mounting to prevent shader compilation stutter during entry
    setTimeout(() => setThumbsMounted(true), 1400)
  }, [])

  if (!product) return <div style={{ color: "#000", padding: 40 }}>Product not found</div>

  const currentVariant = product.variants[variantIndex]
  const currentColor = currentVariant?.colors[colorIndex]

  // ── Carousel layout constants ────────────────────────────────────────────
  const n = product.variants.length
  const CENTER_W = 110, ADJ_W = 86
  const CENTER_H = 150, ADJ_H = 118
  const GAP = 24
  const xCenter = 0
  const xLeft = -(ADJ_W + GAP)
  const xRight = CENTER_W + GAP
  const xOffLeft = xLeft * 3
  const xOffRight = xRight + ADJ_W + GAP + ADJ_W + GAP

  const circRel = (i) => {
    let rel = (i - variantIndex + n) % n
    if (rel > Math.floor(n / 2)) rel -= n
    return rel
  }

  const getSlot = (rel) => {
    if (rel === 0) return { tx: xCenter, w: CENTER_W, h: CENTER_H, drop: 0, tilt: 0, vis: 1 }
    if (rel === -1) return { tx: xLeft, w: ADJ_W, h: ADJ_H, drop: 24, tilt: -8, vis: 1 }
    if (rel === 1) return { tx: xRight, w: ADJ_W, h: ADJ_H, drop: 24, tilt: 8, vis: 1 }
    if (rel < 0) return { tx: xOffLeft, w: ADJ_W, h: ADJ_H, drop: 50, tilt: -18, vis: 0 }
    return { tx: xOffRight, w: ADJ_W, h: ADJ_H, drop: 50, tilt: 18, vis: 0 }
  }

  return (
    <div style={{
      width: "100vw", height: "100vh", position: "relative", overflow: "hidden",
      backgroundColor: currentColor?.bg || "#f5f1eb",
      transition: "background-color 1.2s ease",
      color: "#000", fontFamily: "'Inter', sans-serif"
    }}>
      {/* Subtle grain overlay — pure CSS, no network request */}
      <div style={{
        position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
        opacity: 0.03, pointerEvents: "none", zIndex: 1
      }} />

      {/* 3D SCENE */}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 2 }}>
        <Canvas shadows dpr={[1, 1.5]}
          gl={{ antialias: true, powerPreference: "high-performance", stencil: false }}
        >
          <Suspense fallback={<Loader />}>
            <ChairExperience
              product={product}
              variantIndex={variantIndex}
              colorIndex={colorIndex}
              onArrival={handleArrival}
              onModelLoad={handleModelLoad}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* OVERLAY UI */}
      <div style={{
        position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
        zIndex: 10, padding: "60px",
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        pointerEvents: "none"
      }}>

        {/* TOP NAVBAR */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", pointerEvents: "all" }}>
          <button
            onClick={() => navigate("/")}
            ref={el => uiRefs.current[0] = el}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: "14px", fontWeight: 700, letterSpacing: "0.2em", display: "flex", alignItems: "center", gap: "10px", opacity: 0 }}
          >
            ← BACK TO MUSEUM
          </button>
          <div
            ref={el => uiRefs.current[1] = el}
            style={{ fontSize: "18px", fontWeight: 900, letterSpacing: "0.5em", opacity: 0 }}
          >
            NIV ATELIER
          </div>
          <div style={{ display: "flex", gap: "40px" }}>
            <span ref={el => uiRefs.current[9] = el} style={{ fontSize: "12px", fontWeight: 600, cursor: "pointer", opacity: 0 }}>COLLECTION</span>
            <span ref={el => uiRefs.current[10] = el} style={{ fontSize: "12px", fontWeight: 600, cursor: "pointer", opacity: 0 }}>ABOUT</span>
          </div>
        </div>

        {/* BOTTOM UI */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", pointerEvents: "all" }}>

          {/* LEFT — product info + colors */}
          <div style={{ maxWidth: "400px" }}>
            <div ref={el => uiRefs.current[2] = el} style={{ fontSize: "12px", letterSpacing: "0.3em", marginBottom: "10px", opacity: 0 }}>
              SERIES / {currentVariant?.name?.toUpperCase() || ''}
            </div>
            <h1 ref={el => uiRefs.current[3] = el} style={{ fontSize: "48px", fontWeight: 300, marginBottom: "10px", opacity: 0, textTransform: "uppercase" }}>
              {currentVariant?.name || ''}
            </h1>
            <p ref={el => uiRefs.current[8] = el} style={{ color: "rgba(0,0,0,0.6)", fontSize: "14px", maxWidth: "340px", marginBottom: "24px", lineHeight: 1.6, opacity: 0 }}>
              {currentVariant?.description || ''}
            </p>

            {/* COLOR SWITCHER */}
            <div ref={el => uiRefs.current[7] = el} style={{ display: "flex", gap: "10px", opacity: 0 }}>
              {currentVariant?.colors.map((c, i) => (
                <button
                  key={i}
                  onClick={() => !isTourPlaying.current && setColorIndex(i)}
                  style={{
                    width: "24px", height: "24px", borderRadius: "50%",
                    backgroundColor: c.hex,
                    border: colorIndex === i ? "1.5px solid #000" : "1.5px solid transparent",
                    cursor: isTourPlaying.current ? "default" : "pointer",
                    transition: "transform 0.3s",
                    transform: colorIndex === i ? "scale(1.15)" : "scale(1)",
                  }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* RIGHT — specs + price + cart */}
          <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "24px" }}>

            {/* SPEC PANEL */}
            <div
              ref={el => uiRefs.current[5] = el}
              style={{ opacity: 0 }}
            >
              {/* Hairline top rule */}
              <div style={{ width: "220px", height: "1px", backgroundColor: "rgba(0,0,0,0.12)", marginBottom: "18px", marginLeft: "auto" }} />

              {/* Spec grid — 2 cols × 3 rows */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "14px 32px",
                marginBottom: "18px",
              }}>
                {currentVariant?.specs && Object.entries(currentVariant.specs).map(([label, value]) => (
                  <div key={label} style={{ textAlign: "left" }}>
                    <div style={{
                      fontSize: "9px",
                      fontWeight: 600,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "rgba(0,0,0,0.38)",
                      marginBottom: "3px",
                    }}>
                      {label}
                    </div>
                    <div style={{
                      fontSize: "13px",
                      fontWeight: 500,
                      color: "rgba(0,0,0,0.82)",
                      letterSpacing: "0.02em",
                    }}>
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Hairline bottom rule */}
              <div style={{ width: "220px", height: "1px", backgroundColor: "rgba(0,0,0,0.12)", marginLeft: "auto" }} />
            </div>

            {/* PRICE */}
            <div ref={el => uiRefs.current[6] = el} style={{ fontSize: "32px", fontWeight: 500, opacity: 0 }}>
              {["$2,450", "$2,850", "$3,100", "$4,200", "$5,800"][variantIndex]}
            </div>

            {/* ADD TO CART */}
            <button
              ref={el => uiRefs.current[11] = el}
              style={{
                backgroundColor: "#000", color: "#fff", border: "none",
                padding: "20px 50px", fontSize: "12px", fontWeight: 600,
                letterSpacing: "0.3em", cursor: "pointer", opacity: 0,
                transition: "transform 0.3s"
              }}
              onMouseEnter={e => { e.target.style.transform = "scale(1.05)" }}
              onMouseLeave={e => { e.target.style.transform = "scale(1)" }}
            >
              ADD TO CART
            </button>
          </div>
        </div>

        {/* ── CIRCULAR 3-SLOT ARC CAROUSEL — GPU-smooth (transform only) ── */}
        <div
          ref={el => uiRefs.current[4] = el}
          style={{
            position: "absolute",
            bottom: "30px",
            left: "50%",
            marginLeft: `${-CENTER_W / 2}px`,
            width: `${CENTER_W}px`,
            height: "210px",
            overflow: "visible",
            opacity: 0,
            pointerEvents: "all",
          }}
        >
          <style>{`
            @keyframes thumbPulse {
              0%,100%{ box-shadow:0 0 0 0   rgba(0,0,0,.11),0 10px 28px rgba(0,0,0,.15) }
              50%    { box-shadow:0 0 0 5px rgba(0,0,0,.05),0 10px 28px rgba(0,0,0,.15) }
            }
            /* Only transition transform + opacity — both GPU composited, zero layout cost */
            .ct-item {
              position:        absolute;
              bottom:          0;
              left:            0;
              display:         flex;
              flex-direction:  column;
              align-items:     center;
              gap:             9px;
              will-change:     transform, opacity;
              transition:
                transform  0.6s cubic-bezier(0.34,1.06,0.64,1),
                opacity    0.35s ease;
            }
            .ct-item:hover .ct-oval {
              box-shadow: 0 20px 44px rgba(0,0,0,0.22) !important;
            }
            .ct-oval {
              border-radius: 999px;
              overflow:      hidden;
              will-change:   width, height;
              transition:
                width      0.6s cubic-bezier(0.34,1.06,0.64,1),
                height     0.6s cubic-bezier(0.34,1.06,0.64,1),
                box-shadow 0.4s ease,
                border     0.3s ease,
                filter     0.38s ease;
            }
          `}</style>

          {product.variants.map((v, i) => {
            const rel = circRel(i)
            const slot = getSlot(rel)
            const isActive = rel === 0

            return (
              <div
                key={i}
                className="ct-item"
                onClick={() => !isTourPlaying.current && slot.vis && setVariantIndex(i)}
                style={{
                  // translateX handles horizontal slide — GPU composited, never causes layout
                  transform: `translateX(${slot.tx}px) translateY(${slot.drop}px) rotate(${slot.tilt}deg)`,
                  opacity: slot.vis,
                  pointerEvents: slot.vis ? "all" : "none",
                  cursor: slot.vis ? "pointer" : "default",
                  zIndex: isActive ? 10 : 1,
                }}
              >
                {/* Oval — clips the 3D canvas into a pill shape */}
                <div
                  className="ct-oval"
                  style={{
                    width: `${slot.w}px`,
                    height: `${slot.h}px`,
                    border: isActive ? "2.5px solid rgba(0,0,0,0.78)" : "1.5px solid rgba(0,0,0,0.11)",
                    outline: isActive ? "4px solid rgba(0,0,0,0.06)" : "4px solid transparent",
                    outlineOffset: "2px",
                    boxShadow: isActive ? "0 10px 32px rgba(0,0,0,0.18)" : "0 3px 10px rgba(0,0,0,0.07)",
                    animation: isActive ? "thumbPulse 3s ease-in-out infinite" : "none",
                    filter: !isActive ? "brightness(0.68) saturate(0.55)" : "none",
                    background: currentColor?.bg || "#f5f1eb",
                  }}
                >
                  {/* Wait until arrival animation is finished to compile 5× WebGL shaders */}
                  {thumbsMounted && (
                    <ModelThumbnail
                      modelPath={v.model}
                      color={isActive ? currentColor?.hex : v.colors[0].hex}
                      isCenter={isActive}
                    />
                  )}
                </div>

                {/* Variant name — only visible under active */}
                <span style={{
                  fontSize: "8px",
                  fontWeight: 700,
                  letterSpacing: "0.17em",
                  textTransform: "uppercase",
                  color: isActive ? "rgba(0,0,0,0.75)" : "rgba(0,0,0,0.2)",
                  opacity: isActive ? 1 : 0,
                  transition: "opacity 0.4s ease",
                  whiteSpace: "nowrap",
                }}>
                  {v.name}
                </span>
              </div>
            )
          })}
        </div>

      </div>
    </div>
  )
}