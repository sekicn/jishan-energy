import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

function makeRadialTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(128, 128, 4, 128, 128, 126)
  gradient.addColorStop(0, 'rgba(0,0,0,.42)')
  gradient.addColorStop(.45, 'rgba(0,0,0,.15)')
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(canvas)
}

function roundedPanelPath(width, height, radius, centerY, z) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = centerY - height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  const points = shape.getPoints(64).map((point) => new THREE.Vector3(point.x, point.y, z))
  return new THREE.CatmullRomCurve3(points, true, 'centripetal')
}

function makeScreenTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return { canvas, texture }
}

export function createChargerScene(container, { onError } = {}) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100)
  const defaultCamera = new THREE.Vector3(4.15, 2.85, 7.4)
  camera.position.copy(defaultCamera)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.setAttribute('aria-hidden', 'true')
  renderer.domElement.addEventListener('webglcontextlost', () => onError?.())
  container.appendChild(renderer.domElement)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, .04).texture
  scene.environment = environment
  room.dispose()
  pmrem.dispose()

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(.22, 1.55, 0)
  controls.enableDamping = true
  controls.dampingFactor = .055
  controls.enablePan = false
  controls.minDistance = 6.2
  controls.maxDistance = 10.5
  controls.minPolarAngle = .88
  controls.maxPolarAngle = 1.58
  controls.autoRotate = true
  controls.autoRotateSpeed = .32
  controls.update()

  const hemi = new THREE.HemisphereLight(0xf2f7ff, 0x454b53, 2.4)
  scene.add(hemi)
  const key = new THREE.DirectionalLight(0xffffff, 4.8)
  key.position.set(3.5, 6.5, 5)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.left = key.shadow.camera.bottom = -4
  key.shadow.camera.right = key.shadow.camera.top = 4
  key.shadow.bias = -.0003
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x7ddfd1, 3.1)
  rim.position.set(-4, 3.5, -3)
  scene.add(rim)
  const fill = new THREE.PointLight(0x85baff, 12, 12, 2)
  fill.position.set(3, 2, 3)
  scene.add(fill)

  const product = new THREE.Group()
  product.rotation.y = -.18
  scene.add(product)
  const shellMaterial = new THREE.MeshPhysicalMaterial({ color: 0xdde0e2, metalness: .45, roughness: .24, clearcoat: .85, clearcoatRoughness: .18 })
  const glassMaterial = new THREE.MeshPhysicalMaterial({ color: 0x070b0e, metalness: .58, roughness: .14, clearcoat: 1, clearcoatRoughness: .07 })
  const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x121619, metalness: .28, roughness: .43 })
  const cableMaterial = new THREE.MeshStandardMaterial({ color: 0x15191c, metalness: .1, roughness: .5 })
  const metalMaterial = new THREE.MeshStandardMaterial({ color: 0xaeb6bc, metalness: .94, roughness: .18 })

  const mount = new THREE.Mesh(new RoundedBoxGeometry(1.12, 1.4, .18, 4, .08), darkMaterial)
  mount.position.set(0, 2.1, -.43)
  product.add(mount)
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.94, 2.94, .68, 8, .22), shellMaterial)
  body.position.y = 2.08
  body.castShadow = true
  product.add(body)
  const panel = new THREE.Mesh(new RoundedBoxGeometry(1.68, 2.68, .055, 8, .19), glassMaterial)
  panel.position.set(0, 2.09, .355)
  product.add(panel)

  const ledMaterial = new THREE.MeshStandardMaterial({ color: 0x6ee7c0, emissive: 0x52e6b4, emissiveIntensity: 3, roughness: .25, toneMapped: false })
  const led = new THREE.Mesh(new THREE.TubeGeometry(roundedPanelPath(1.55, 2.54, .17, 2.09, .397), 160, .012, 8, true), ledMaterial)
  product.add(led)
  const ledGlowMaterial = new THREE.MeshBasicMaterial({ color: 0x55d9b0, transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  const ledGlow = new THREE.Mesh(new THREE.TubeGeometry(roundedPanelPath(1.55, 2.54, .17, 2.09, .4), 160, .045, 8, true), ledGlowMaterial)
  product.add(ledGlow)

  const { canvas: screenCanvas, texture: screenTexture } = makeScreenTexture()
  const screenMaterial = new THREE.MeshBasicMaterial({ map: screenTexture, transparent: true, depthWrite: false, toneMapped: false })
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.85), screenMaterial)
  screen.position.set(0, 2.12, .403)
  product.add(screen)

  const lowerLogoCanvas = document.createElement('canvas')
  lowerLogoCanvas.width = 512
  lowerLogoCanvas.height = 64
  const logoContext = lowerLogoCanvas.getContext('2d')
  logoContext.fillStyle = '#d7dde1'
  logoContext.font = '500 23px Arial'
  logoContext.textAlign = 'center'
  logoContext.fillText('J I S H A N   ·   W A L L   C O N N E C T O R', 256, 38)
  const logoTexture = new THREE.CanvasTexture(lowerLogoCanvas)
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.34, .17), new THREE.MeshBasicMaterial({ map: logoTexture, transparent: true, toneMapped: false }))
  logo.position.set(0, .97, .405)
  product.add(logo)

  const holster = new THREE.Group()
  const holsterBack = new THREE.Mesh(new RoundedBoxGeometry(.44, .74, .25, 4, .08), darkMaterial)
  holsterBack.position.set(1.13, 1.73, -.02)
  holster.add(holsterBack)
  const holsterRing = new THREE.Mesh(new THREE.TorusGeometry(.18, .045, 10, 32), metalMaterial)
  holsterRing.position.set(1.13, 1.82, .15)
  holster.add(holsterRing)
  product.add(holster)

  const plug = new THREE.Group()
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(.135, .36, 6, 16), darkMaterial)
  grip.castShadow = true
  plug.add(grip)
  const gripBand = new THREE.Mesh(new THREE.CylinderGeometry(.147, .147, .09, 24), metalMaterial)
  gripBand.position.y = .23
  plug.add(gripBand)
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(.105, .12, .25, 24), darkMaterial)
  nozzle.position.y = .39
  plug.add(nozzle)
  const nozzleTip = new THREE.Mesh(new THREE.CylinderGeometry(.075, .09, .09, 24), metalMaterial)
  nozzleTip.position.y = .55
  plug.add(nozzleTip)
  const plugLightMaterial = new THREE.MeshBasicMaterial({ color: 0x6ee7c0, toneMapped: false })
  const plugLight = new THREE.Mesh(new THREE.TorusGeometry(.12, .012, 8, 28), plugLightMaterial)
  plugLight.rotation.x = Math.PI / 2
  plugLight.position.y = .27
  plug.add(plugLight)
  product.add(plug)

  let cableCurve
  let cable
  let cableProgress = 0
  let targetPlugged = true
  let currentStatus = 'charging'
  let currentPower = 7.04
  let currentTheme = 'light'

  function dockPosition(progress) {
    const docked = new THREE.Vector3(1.13, 1.72, .16)
    const connected = new THREE.Vector3(1.92, 1.95, .34)
    return docked.lerp(connected, progress)
  }

  function rebuildCable() {
    const end = plug.position.clone().add(new THREE.Vector3(0, -.36, 0))
    cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(.24, .67, .02),
      new THREE.Vector3(.23, .29, .04),
      new THREE.Vector3(.82, .13, .19),
      new THREE.Vector3(1.49 + cableProgress * .17, .47, .28),
      new THREE.Vector3(end.x + .12, Math.max(.65, end.y - .6), end.z),
      end
    ], false, 'centripetal')
    const geometry = new THREE.TubeGeometry(cableCurve, 72, .068, 12, false)
    if (cable) {
      cable.geometry.dispose()
      cable.geometry = geometry
    } else {
      cable = new THREE.Mesh(geometry, cableMaterial)
      cable.castShadow = true
      product.add(cable)
    }
  }
  plug.position.copy(dockPosition(targetPlugged ? 1 : 0))
  cableProgress = targetPlugged ? 1 : 0
  rebuildCable()

  const particleCount = 22
  const particleMaterial = new THREE.MeshBasicMaterial({ color: 0x8affd8, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  const particleGeometry = new THREE.SphereGeometry(.035, 8, 8)
  const particles = Array.from({ length: particleCount }, () => {
    const particle = new THREE.Mesh(particleGeometry, particleMaterial)
    particle.visible = false
    product.add(particle)
    return particle
  })

  const floorMaterial = new THREE.MeshStandardMaterial({ color: 0xbec5c9, metalness: .1, roughness: .75, transparent: true, opacity: .19 })
  const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(2.75, 80), floorMaterial)
  floorDisc.rotation.x = -Math.PI / 2
  floorDisc.position.y = -.015
  floorDisc.receiveShadow = true
  scene.add(floorDisc)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 5), new THREE.MeshBasicMaterial({ map: makeRadialTexture(), transparent: true, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(.3, .005, 0)
  scene.add(shadow)
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .11 }))
  shadowFloor.rotation.x = -Math.PI / 2
  shadowFloor.position.y = -.02
  shadowFloor.receiveShadow = true
  scene.add(shadowFloor)

  const rings = Array.from({ length: 3 }, (_, index) => {
    const material = new THREE.MeshBasicMaterial({ color: 0x55d9b0, transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.22 + index * .38, 1.23 + index * .38, 80), material)
    ring.rotation.x = -Math.PI / 2
    ring.position.set(.35, .018 + index * .002, .05)
    scene.add(ring)
    return ring
  })

  function drawScreen() {
    const context = screenCanvas.getContext('2d')
    context.clearRect(0, 0, 512, 512)
    const charging = currentStatus === 'charging'
    const connected = currentStatus === 'connected'
    const complete = currentStatus === 'complete'
    const color = charging || complete ? '#78efbf' : connected ? '#83b9ff' : '#a5afb7'
    context.textAlign = 'center'
    context.fillStyle = '#e3e8eb'
    context.font = '500 22px Arial'
    context.fillText('J I S H A N', 256, 83)
    context.strokeStyle = color
    context.lineWidth = 5
    context.beginPath()
    context.arc(256, 189, 48, 0, Math.PI * 2)
    context.stroke()
    context.fillStyle = color
    context.beginPath()
    context.moveTo(266, 139)
    context.lineTo(229, 192)
    context.lineTo(252, 192)
    context.lineTo(242, 237)
    context.lineTo(283, 178)
    context.lineTo(259, 178)
    context.closePath()
    context.fill()
    if (charging) {
      context.font = '300 102px Arial'
      context.fillText(currentPower.toFixed(1), 244, 351)
      context.font = '400 24px Arial'
      context.fillStyle = '#a6b0b7'
      context.fillText('kW', 337, 346)
    } else {
      context.font = '300 45px Arial'
      context.fillText(complete ? 'COMPLETE' : connected ? 'CONNECTED' : 'READY', 256, 338)
    }
    context.font = '400 17px Arial'
    context.fillStyle = color
    context.fillText(charging ? 'CHARGING' : complete ? 'TARGET REACHED' : connected ? 'READY TO CHARGE' : 'PLUG IN TO START', 256, 397)
    screenTexture.needsUpdate = true
  }
  drawScreen()

  let paused = false
  let frame
  const clock = new THREE.Clock()
  let elapsed = 0
  function animate() {
    if (paused) return
    frame = requestAnimationFrame(animate)
    const delta = Math.min(clock.getDelta(), .05)
    elapsed += delta
    const previousProgress = cableProgress
    cableProgress = THREE.MathUtils.damp(cableProgress, targetPlugged ? 1 : 0, 5, delta)
    plug.position.copy(dockPosition(cableProgress))
    plug.rotation.z = THREE.MathUtils.lerp(.08, -.34, cableProgress)
    if (Math.abs(previousProgress - cableProgress) > .00005) rebuildCable()

    const charging = currentStatus === 'charging'
    const pulse = .5 + .5 * Math.sin(elapsed * 2.1)
    ledMaterial.emissiveIntensity = charging ? 2.5 + pulse * 1.35 : 1.5 + pulse * .45
    ledGlowMaterial.opacity = charging ? .07 + pulse * .11 : .035 + pulse * .035
    plugLightMaterial.color.set(charging ? 0x78efbf : currentStatus === 'connected' ? 0x80b6ff : 0x66747d)
    particles.forEach((particle, index) => {
      particle.visible = charging
      if (!charging || !cableCurve) return
      const speed = .12 + currentPower / 7 * .1
      const t = (index / particleCount + elapsed * speed) % 1
      const point = cableCurve.getPoint(t)
      point.z += .073
      particle.position.copy(point)
      const scale = .7 + .45 * Math.sin((t + elapsed) * Math.PI * 2)
      particle.scale.setScalar(scale)
    })
    rings.forEach((ring, index) => {
      const wave = (elapsed * .24 + index / rings.length) % 1
      ring.visible = charging
      ring.scale.setScalar(.82 + wave * .55)
      ring.material.opacity = (1 - wave) * .18
    })
    controls.update()
    renderer.render(scene, camera)
  }

  function resize() {
    const { width, height } = container.getBoundingClientRect()
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    if (paused) renderer.render(scene, camera)
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  const renderWhenPaused = () => { if (paused) renderer.render(scene, camera) }
  controls.addEventListener('change', renderWhenPaused)
  resize()
  animate()

  return {
    setState(state) {
      const nextStatus = state.status || 'idle'
      const statusChanged = nextStatus !== currentStatus
      currentStatus = nextStatus
      currentPower = state.power || 0
      targetPlugged = Boolean(state.plugged)
      const color = currentStatus === 'charging' || currentStatus === 'complete' ? 0x65e6b5 : currentStatus === 'connected' ? 0x74aaff : 0x7c8991
      ledMaterial.color.set(color)
      ledMaterial.emissive.set(color)
      ledGlowMaterial.color.set(color)
      particleMaterial.color.set(color)
      rings.forEach((ring) => ring.material.color.set(color))
      if (statusChanged) drawScreen()
      else if (currentStatus === 'charging') drawScreen()
      if (state.theme !== currentTheme) {
        currentTheme = state.theme
        const dark = currentTheme === 'dark'
        shellMaterial.color.set(dark ? 0x777e84 : 0xdde0e2)
        floorMaterial.color.set(dark ? 0x343c40 : 0xbec5c9)
        floorMaterial.opacity = dark ? .24 : .19
        hemi.intensity = dark ? 1.45 : 2.4
        key.intensity = dark ? 3.6 : 4.8
        rim.intensity = dark ? 4.2 : 3.1
        fill.intensity = dark ? 16 : 12
        renderer.toneMappingExposure = dark ? .96 : 1.12
      }
      if (paused) {
        cableProgress = targetPlugged ? 1 : 0
        plug.position.copy(dockPosition(cableProgress))
        plug.rotation.z = THREE.MathUtils.lerp(.08, -.34, cableProgress)
        rebuildCable()
      }
      particles.forEach((particle) => { particle.visible = currentStatus === 'charging' })
      rings.forEach((ring) => { ring.visible = currentStatus === 'charging' })
      if (paused) renderer.render(scene, camera)
    },
    setPaused(value) {
      if (paused === value) return
      paused = value
      controls.autoRotate = !value
      if (value) { cancelAnimationFrame(frame); renderer.render(scene, camera) }
      else { clock.getDelta(); animate() }
    },
    resetView() {
      camera.position.copy(defaultCamera)
      controls.target.set(.22, 1.55, 0)
      controls.update()
      renderer.render(scene, camera)
    },
    dispose() {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      controls.removeEventListener('change', renderWhenPaused)
      controls.dispose()
      const textures = new Set()
      const geometries = new Set()
      const materials = new Set()
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry)
        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material]
        objectMaterials.filter(Boolean).forEach((material) => {
          materials.add(material)
          if (material.map) textures.add(material.map)
        })
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      textures.forEach((texture) => texture.dispose())
      logoTexture.dispose()
      environment.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}
