// Audio service using Web Audio API and free sounds
// Using Freesound.org sounds or generating with Web Audio API

class AudioService {
  constructor() {
    this.audioContext = null
    this.isMuted = localStorage.getItem('audioMuted') === 'true' || false
    this.soundsEnabled = true
  }

  init() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
    } catch (e) {
      console.log('Web Audio API not supported')
      this.soundsEnabled = false
    }
  }

  playMoveSound() {
    if (!this.soundsEnabled || this.isMuted) return
    
    try {
      if (!this.audioContext) this.init()
      
      const now = this.audioContext.currentTime
      const osc = this.audioContext.createOscillator()
      const gain = this.audioContext.createGain()
      
      osc.connect(gain)
      gain.connect(this.audioContext.destination)
      
      osc.frequency.value = 600
      osc.type = 'sine'
      
      gain.gain.setValueAtTime(0.3, now)
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1)
      
      osc.start(now)
      osc.stop(now + 0.1)
    } catch (e) {
      console.log('Audio playback error:', e)
    }
  }

  playSuccessSound() {
    if (!this.soundsEnabled || this.isMuted) return
    
    try {
      if (!this.audioContext) this.init()
      
      const now = this.audioContext.currentTime
      const notes = [523.25, 659.25, 783.99] // C, E, G
      
      notes.forEach((freq, index) => {
        const osc = this.audioContext.createOscillator()
        const gain = this.audioContext.createGain()
        
        osc.connect(gain)
        gain.connect(this.audioContext.destination)
        
        osc.frequency.value = freq
        osc.type = 'sine'
        
        const startTime = now + (index * 0.1)
        gain.gain.setValueAtTime(0.3, startTime)
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3)
        
        osc.start(startTime)
        osc.stop(startTime + 0.3)
      })
    } catch (e) {
      console.log('Audio playback error:', e)
    }
  }

  playErrorSound() {
    if (!this.soundsEnabled || this.isMuted) return
    
    try {
      if (!this.audioContext) this.init()
      
      const now = this.audioContext.currentTime
      const osc = this.audioContext.createOscillator()
      const gain = this.audioContext.createGain()
      
      osc.connect(gain)
      gain.connect(this.audioContext.destination)
      
      osc.frequency.value = 200
      osc.type = 'sine'
      
      gain.gain.setValueAtTime(0.3, now)
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2)
      
      osc.start(now)
      osc.stop(now + 0.2)
    } catch (e) {
      console.log('Audio playback error:', e)
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted
    localStorage.setItem('audioMuted', this.isMuted)
    return this.isMuted
  }
}

export default new AudioService()
