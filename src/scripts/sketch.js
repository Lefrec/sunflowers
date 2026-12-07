import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'

import gsap from 'gsap'

import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default class Sketch {
  constructor() {
    this.canvas = document.querySelector('.model canvas')

    this.start()
  }

  start() {
    this.setup()
  }

  setup() {
    this.scene = new THREE.Scene()

    this.addCamera()

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true })

    this.addLights()
    // this.addCube()
    this.addModel()

    this.resize()
    this.render()

    window.addEventListener('resize', () => this.resize())
  }

  setupTween() {

  }

  addCamera() {
    this.camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 100)
    this.camera.position.z = 1
    this.camera.zoom = 1.8525
  }

  addLights() {
    this.light = new THREE.AmbientLight(0xffffff, 2)
    this.scene.add(this.light)
  }

  addCube() {
    this.cube = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: 0xFF0000 })
    )
    this.scene.add(this.cube)

    this.setupTween()
  }

  addModel() {
    // À compléter
  }

  resize() {
    const w = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  render() {
    this.update()
    this.renderer.render(this.scene, this.camera)
    requestAnimationFrame(() => this.render())
  }

  update() {

  }
}
