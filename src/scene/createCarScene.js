import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

function shadowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(128, 128, 10, 128, 128, 128)
  gradient.addColorStop(0, 'rgba(0,0,0,.38)')
  gradient.addColorStop(.5, 'rgba(0,0,0,.14)')
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(canvas)
}

function windowShape(points, material, z) {
  const shape = new THREE.Shape()
  points.forEach(([x, y], index) => index ? shape.lineTo(x, y) : shape.moveTo(x, y))
  shape.closePath()
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), material)
  mesh.position.z = z
  return mesh
}

export function createCarScene(container, { onError } = {}) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 100)
  camera.position.set(5.4, 3.0, 6.5)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)
  renderer.domElement.addEventListener('webglcontextlost', () => onError?.())

  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, .04).texture
  scene.environment = environment
  room.dispose()
  pmrem.dispose()

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, .85, 0)
  controls.enableDamping = true
  controls.dampingFactor = .06
  controls.enablePan = false
  controls.minDistance = 6.4
  controls.maxDistance = 10
  controls.minPolarAngle = .85
  controls.maxPolarAngle = 1.48
  controls.autoRotate = true
  controls.autoRotateSpeed = .42
  controls.update()

  const hemi = new THREE.HemisphereLight(0xffffff, 0x6e7480, 2.6)
  scene.add(hemi)
  const key = new THREE.DirectionalLight(0xffffff, 4.2)
  key.position.set(3, 7, 5)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.left = key.shadow.camera.bottom = -5
  key.shadow.camera.right = key.shadow.camera.top = 5
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x9cc8ff, 2.4)
  rim.position.set(-5, 3, -4)
  scene.add(rim)

  const car = new THREE.Group()
  car.rotation.y = -.22
  scene.add(car)
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xbfc3c7, metalness: .72, roughness: .24, clearcoat: 1, clearcoatRoughness: .12 })
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x14222d, metalness: .45, roughness: .12, clearcoat: 1, side: THREE.DoubleSide })
  const black = new THREE.MeshStandardMaterial({ color: 0x101214, metalness: .2, roughness: .48 })
  const chrome = new THREE.MeshStandardMaterial({ color: 0xaeb5bb, metalness: .92, roughness: .18 })

  const silhouette = new THREE.Shape()
  silhouette.moveTo(-2.28, .48)
  silhouette.lineTo(-2.32, .7)
  silhouette.quadraticCurveTo(-2.15, .91, -1.45, 1.02)
  silhouette.quadraticCurveTo(-.82, 1.48, -.42, 1.58)
  silhouette.quadraticCurveTo(.15, 1.68, .55, 1.53)
  silhouette.quadraticCurveTo(1.08, 1.26, 1.52, 1.03)
  silhouette.quadraticCurveTo(2.13, .98, 2.3, .72)
  silhouette.lineTo(2.26, .49)
  silhouette.quadraticCurveTo(0, .33, -2.28, .48)
  const bodyGeometry = new THREE.ExtrudeGeometry(silhouette, { depth: 1.56, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: .12, bevelThickness: .12, curveSegments: 16 })
  bodyGeometry.translate(0, 0, -.78)
  const body = new THREE.Mesh(bodyGeometry, paint)
  body.castShadow = true
  car.add(body)

  const rearWindow = [[-1.27, 1.04], [-.55, 1.47], [-.05, 1.52], [-.17, 1.06]]
  const frontWindow = [[-.05, 1.06], [.06, 1.51], [.48, 1.43], [1.28, 1.06]]
  for (const side of [-1, 1]) {
    const z = side * .905
    car.add(windowShape(rearWindow, glass, z), windowShape(frontWindow, glass, z))
    const divider = new THREE.Mesh(new RoundedBoxGeometry(.035, .48, .025, 2, .01), black)
    divider.position.set(-.09, 1.28, z + side * .006)
    divider.rotation.z = -.1
    car.add(divider)
    for (const x of [-.66, .64]) {
      const handle = new THREE.Mesh(new RoundedBoxGeometry(.28, .035, .035, 2, .012), chrome)
      handle.position.set(x, .95, z + side * .02)
      car.add(handle)
    }
  }

  const roof = new THREE.Mesh(new RoundedBoxGeometry(1.25, .055, 1.46, 4, .06), glass)
  roof.position.set(-.06, 1.56, 0)
  roof.rotation.z = -.02
  car.add(roof)

  const tireGeometry = new THREE.CylinderGeometry(.47, .47, .3, 48)
  const rimGeometry = new THREE.CylinderGeometry(.31, .31, .315, 32)
  const hubGeometry = new THREE.CylinderGeometry(.09, .09, .33, 24)
  for (const x of [-1.47, 1.47]) {
    for (const side of [-1, 1]) {
      const wheel = new THREE.Group()
      wheel.position.set(x, .5, side * .88)
      const tire = new THREE.Mesh(tireGeometry, black)
      tire.rotation.x = Math.PI / 2
      tire.castShadow = true
      const rimMesh = new THREE.Mesh(rimGeometry, chrome)
      rimMesh.rotation.x = Math.PI / 2
      const hub = new THREE.Mesh(hubGeometry, black)
      hub.rotation.x = Math.PI / 2
      wheel.add(tire, rimMesh, hub)
      for (let i = 0; i < 5; i++) {
        const spoke = new THREE.Mesh(new RoundedBoxGeometry(.075, .48, .025, 2, .015), black)
        spoke.position.z = side * .17
        spoke.rotation.z = i * Math.PI / 5
        wheel.add(spoke)
      }
      car.add(wheel)
    }
  }

  const lightMaterial = new THREE.MeshStandardMaterial({ color: 0xe9f5ff, emissive: 0xc4e6ff, emissiveIntensity: 2.2 })
  const tailMaterial = new THREE.MeshStandardMaterial({ color: 0xd8333d, emissive: 0xa61220, emissiveIntensity: 1.4 })
  for (const side of [-1, 1]) {
    const headlight = new THREE.Mesh(new RoundedBoxGeometry(.055, .1, .5, 3, .03), lightMaterial)
    headlight.position.set(2.3, .82, side * .56)
    car.add(headlight)
    const tail = new THREE.Mesh(new RoundedBoxGeometry(.055, .11, .5, 3, .03), tailMaterial)
    tail.position.set(-2.31, .82, side * .56)
    car.add(tail)
  }

  const hoodPivot = new THREE.Group()
  hoodPivot.position.set(.97, 1.03, 0)
  const hood = new THREE.Mesh(new RoundedBoxGeometry(1.18, .055, 1.58, 3, .04), paint)
  hood.position.x = .57
  hoodPivot.add(hood)
  car.add(hoodPivot)
  const trunkPivot = new THREE.Group()
  trunkPivot.position.set(-1.25, 1.0, 0)
  const trunk = new THREE.Mesh(new RoundedBoxGeometry(.94, .055, 1.55, 3, .04), paint)
  trunk.position.x = -.43
  trunkPivot.add(trunk)
  car.add(trunkPivot)

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.3), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = .015
  scene.add(ground)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .1 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  let paused = false
  let frame
  let currentTheme = 'light'
  const target = { frunk: 0, trunk: 0 }
  const clock = new THREE.Clock()
  function animate() {
    if (paused) return
    frame = requestAnimationFrame(animate)
    const delta = Math.min(clock.getDelta(), .05)
    hoodPivot.rotation.z = THREE.MathUtils.damp(hoodPivot.rotation.z, target.frunk, 6, delta)
    trunkPivot.rotation.z = THREE.MathUtils.damp(trunkPivot.rotation.z, target.trunk, 6, delta)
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
  resize()
  animate()

  return {
    setState(state) {
      target.frunk = state.frunk ? .56 : 0
      target.trunk = state.trunk ? -.5 : 0
      glass.color.set(state.climate ? 0x17435b : 0x14222d)
      if (state.theme !== currentTheme) {
        currentTheme = state.theme
        const dark = currentTheme === 'dark'
        paint.color.set(dark ? 0x8c9299 : 0xbfc3c7)
        hemi.intensity = dark ? 1.5 : 2.6
        key.intensity = dark ? 3.3 : 4.2
        renderer.toneMappingExposure = dark ? .95 : 1.15
      }
      if (paused) renderer.render(scene, camera)
    },
    setPaused(value) {
      if (paused === value) return
      paused = value
      controls.autoRotate = !value
      if (value) cancelAnimationFrame(frame)
      else { clock.getDelta(); animate() }
    },
    resetView() {
      camera.position.set(5.4, 3, 6.5)
      controls.target.set(0, .85, 0)
      controls.update()
    },
    dispose() {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      controls.dispose()
      const textures = new Set()
      scene.traverse((object) => {
        object.geometry?.dispose()
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        materials.filter(Boolean).forEach((material) => {
          if (material.map) textures.add(material.map)
          material.dispose()
        })
      })
      textures.forEach((texture) => texture.dispose())
      environment.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}
