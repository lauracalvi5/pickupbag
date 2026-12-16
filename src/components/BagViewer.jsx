import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import { RotateCw, Crosshair } from 'lucide-react'
import { buildBag, disposeBag } from '../three/buildBag'
import { studioScene, setAnisotropy } from '../three/fabrics'
import { useBagStore, getCuerpo, acabadoDe } from '../store/bagStore'

// Luz de estudio: se calcula una sola vez
function Studio() {
  const get = useThree((s) => s.get)
  useEffect(() => {
    const { gl, scene, invalidate } = get()
    setAnisotropy(gl.capabilities.getMaxAnisotropy())
    const pm = new THREE.PMREMGenerator(gl), rt = pm.fromScene(studioScene(), 0.03)
    scene.environment = rt.texture; invalidate()
    return () => { scene.environment = null; rt.dispose(); pm.dispose() }
  }, [get])
  return null
}

function Bag({ sel, recenter, vistaCorrea }) {
  const get = useThree((s) => s.get)
  const invalidate = useThree((s) => s.invalidate)
  const controls = useThree((s) => s.controls)
  const size = useThree((s) => s.size)
  const cuerpo = getCuerpo(sel.cuerpo)
  const bag = useMemo(
    () => buildBag({ cuerpo, talle: sel.talle, acabado: acabadoDe(sel.tela, sel.color), color: sel.color, cierre: sel.cierre, correa: sel.correa, correa2: sel.correa2 }, () => invalidate()),
    [cuerpo, sel.talle, sel.tela, sel.color, sel.cierre, sel.correa, sel.correa2, invalidate],
  )
  useEffect(() => () => disposeBag(bag), [bag])
  const lastKey = useRef(null)
  // encuadre: se recalcula al cambiar de cuerpo/talle/correa o al tocar "Centrar"
  useLayoutEffect(() => {
    const { camera, controls } = get()
    if (!controls) return
    const key = `${sel.cuerpo}|${sel.talle}|${sel.correa}+${sel.correa2}|${recenter}|${vistaCorrea}`
    if (lastKey.current === key) return
    const reset = !lastKey.current || !lastKey.current.startsWith(`${sel.cuerpo}|`) || lastKey.current.split('|')[3] !== String(recenter) || lastKey.current.split('|')[4] !== String(vistaCorrea)
    lastKey.current = key
    bag.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(bag), s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3())
    const t = Math.tan(camera.fov * Math.PI / 360), aspect = size.width / size.height
    const dist = Math.max(s.y / (2 * t), s.x / (2 * t * aspect)) * 1.3 + s.z * 0.3
    controls.target.set(vistaCorrea ? c.x * 0.5 : 0, c.y * 0.95, c.z * 0.3)
    const dir = reset ? (vistaCorrea ? new THREE.Vector3(-0.95, 0.22, 0.85) : new THREE.Vector3(-0.45, 0.34, 1)).normalize() : camera.position.clone().sub(controls.target).normalize()
    camera.position.copy(controls.target).addScaledVector(dir, dist)
    controls.minDistance = dist * 0.35; controls.maxDistance = dist * 1.8; controls.update(); invalidate()
  }, [bag, controls, get, size, sel.cuerpo, sel.talle, sel.correa, sel.correa2, recenter, vistaCorrea, invalidate])
  return <primitive object={bag} />
}

export default function BagViewer() {
  const seleccion = useBagStore((s) => s.seleccion)
  const paso = useBagStore((s) => s.paso)
  // cada pieza aparece recién en su paso: sin cierre hasta "Cierre" y sin correa ni argollas hasta "Correa"
  const sel = useMemo(() => ({ ...seleccion, cierre: paso < 2 ? null : seleccion.cierre, correa: paso < 3 ? null : seleccion.correa, correa2: paso < 3 ? null : seleccion.correa2 }), [seleccion, paso])
  const [giro, setGiro] = useState(false)
  const [recenter, setRecenter] = useState(0)
  const bagKey = `${sel.cuerpo}${sel.talle}${sel.tela}${sel.color}${sel.cierre}${sel.correa}${sel.correa2}`
  return (
    <div className={`relative h-full w-full overflow-hidden rounded-3xl bg-[radial-gradient(110%_85%_at_50%_40%,#fbf7f1_0%,#e2d6c6_100%)] ring-1 ring-[#3b2a20]/10`}>
      <Canvas
        frameloop={giro ? 'always' : 'demand'} dpr={[1, 2]} shadows="percentage"
        camera={{ fov: 30, near: 1, far: 1000, position: [-30, 30, 80] }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1 }}
        style={{ touchAction: 'none' }}
      >
        <Studio />
        <directionalLight castShadow position={[-35, 60, 38]} intensity={1.3} color="#fff1df"
          shadow-mapSize={[1024, 1024]} shadow-camera-left={-55} shadow-camera-right={55} shadow-camera-top={55} shadow-camera-bottom={-55}
          shadow-radius={4} shadow-bias={-0.0005} shadow-normalBias={0.05} />
        <mesh rotation-x={-Math.PI / 2} position-y={0.01} receiveShadow>
          <planeGeometry args={[300, 300]} />
          <shadowMaterial opacity={0.13} />
        </mesh>
        <Bag sel={sel} recenter={recenter} vistaCorrea={paso === 3} />
        <ContactShadows key={bagKey} frames={1} position={[0, 0.02, 0]} scale={110} far={40} blur={2.4} opacity={0.7} resolution={512} />
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} enablePan={false} minPolarAngle={0.25} maxPolarAngle={1.5} rotateSpeed={0.8}
          autoRotate={giro} autoRotateSpeed={2.2} onStart={() => setGiro(false)} />
      </Canvas>
      <p className={`pointer-events-none absolute left-4 top-3 hidden font-mono text-[11px] uppercase tracking-wider sm:block text-[#7a6b5e]`}>
        Vista 3D · arrastrá para girar · pellizcá para zoom
      </p>
      <div className="absolute right-3 top-3 flex gap-2">
        {[
          { on: giro, set: () => setGiro((g) => !g), Icon: RotateCw, label: '360°' },
          { on: false, set: () => setRecenter((r) => r + 1), Icon: Crosshair, label: 'Centrar' },
        ].map(({ on, set, Icon, label }) => (
          <button key={label} onClick={set} aria-label={label}
            className={`flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs backdrop-blur ${on ? 'border-[#b88a5a] bg-[#b88a5a] text-[#3b2a20]' : 'border-[#3b2a20]/10 bg-white/80 text-[#3b2a20]'}`}>
            <Icon size={14} /> <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>
      <p className={`pointer-events-none absolute inset-x-4 bottom-2 text-center text-[11px] text-[#7a6b5e]`}>
        Telas simuladas hasta cargar las fotos de las telas del stock.
      </p>
    </div>
  )
}
