import type { FaceLandmarker } from '@mediapipe/tasks-vision'
import { frameFeatures, mouthOpenness, type Take } from './recognizer.ts'

// Turns the webcam into lip points. Video frames are never stored or sent.
export class LipTracker {
  private landmarker?: FaceLandmarker
  private stream?: MediaStream
  private take: Take | null = null
  private timer = 0
  private lastTime = -1
  private stopped = false

  constructor(
    private video: HTMLVideoElement,
    private onFace: (visible: boolean) => void,
    private onMouth: (openness: number) => void,
  ) {}

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')
      const landmarker = await FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('/wasm'), {
        baseOptions: { modelAssetPath: '/models/face_landmarker.task' },
        runningMode: 'VIDEO',
        numFaces: 1,
      })
      if (this.stopped) {
        landmarker.close()
        this.stop()
        return
      }
      this.landmarker = landmarker
      this.video.srcObject = this.stream
      await this.video.play()
      this.loop()
    } catch (error) {
      this.stop()
      throw error
    }
  }

  stop() {
    this.stopped = true
    cancelAnimationFrame(this.timer)
    this.stream?.getTracks().forEach((track) => track.stop())
    this.video.srcObject = null
    this.landmarker?.close()
    this.landmarker = undefined
  }

  begin() {
    this.take = { frames: [], missed: 0 }
  }

  end(): Take {
    const take = this.take ?? { frames: [], missed: 0 }
    this.take = null
    return take
  }

  private loop = () => {
    if (this.stopped) return
    const { video } = this
    if (video.currentTime !== this.lastTime) {
      this.lastTime = video.currentTime
      const face = this.landmarker!.detectForVideo(video, performance.now()).faceLandmarks[0]
      this.onFace(Boolean(face))
      if (this.take) {
        if (face) {
          const frame = frameFeatures(face, video.videoWidth, video.videoHeight)
          this.take.frames.push(frame)
          this.onMouth(mouthOpenness(frame))
        } else this.take.missed++
      }
    }
    this.timer = requestAnimationFrame(this.loop)
  }
}
