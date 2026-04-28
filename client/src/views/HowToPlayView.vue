<template>
  <div class="guides-view">
    <h1 class="guides-title">📖 How to Play</h1>

    <div class="guides-grid">
      <div class="guide-card racing-card">
        <h3>🏎️ Turbo Drift</h3>
        <p>A top-down racing game with realistic physics. Complete 3 laps as fast as possible.</p>
        <ul>
          <li><strong>W / Arrow Up</strong> – Accelerate</li>
          <li><strong>S / Arrow Down</strong> – Brake / Reverse</li>
          <li><strong>A / D</strong> – Steer left / right</li>
          <li>Drift around corners by steering while moving fast. Hit checkpoints to count laps.</li>
          <li>Avoid walls – they slow you down and bounce your car back.</li>
        </ul>
        <p class="tip">💡 Tip: Take the racing line (inside of corners) to shave seconds off your lap time.</p>
      </div>

      <div class="guide-card shooter-card">
        <h3>🚀 Star Blaster</h3>
        <p>Defend your ship from waves of alien invaders. Survive as long as you can.</p>
        <ul>
          <li><strong>W A S D / Arrow Keys</strong> – Move your ship</li>
          <li><strong>Space / Enter</strong> – Shoot</li>
          <li>Each wave gets harder with more enemies and faster movement.</li>
          <li>You have 3 lives. Colliding with an enemy costs one life.</li>
        </ul>
        <p class="tip">💡 Tip: Stay near the bottom and sweep side-to-side for maximum coverage.</p>
      </div>

      <div class="guide-card memory-card">
        <h3>🧠 Mind Match</h3>
        <p>A memory card matching game. Flip cards and find all pairs before time runs out.</p>
        <ul>
          <li>Click a card to flip it. Find its matching emoji pair.</li>
          <li>Matching pairs stay flipped. Mismatches flip back after a short delay.</li>
          <li>Fewer moves and faster completion = higher score.</li>
          <li>Build combos by matching consecutive pairs without mistakes.</li>
        </ul>
        <p class="tip">💡 Tip: Remember card positions even on mismatches – every flip is information.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.guides-view {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 24px;
  animation: fadeIn 0.4s ease;
}

.guides-title {
  color: white;
  text-align: center;
  font-size: 2.2rem;
  margin-bottom: 32px;
  text-shadow: 0 2px 10px rgba(0,0,0,0.2);
}

.guides-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.guide-card {
  background: rgba(255,255,255,0.95);
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}

.guide-card h3 {
  margin-bottom: 12px;
  font-size: 1.3rem;
}

.guide-card p {
  color: #4b5563;
  line-height: 1.6;
  margin-bottom: 12px;
}

.guide-card ul {
  margin-left: 18px;
  margin-bottom: 14px;
  color: #374151;
}

.guide-card li {
  margin-bottom: 6px;
  line-height: 1.5;
}

.tip {
  background: #eff6ff;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #1e40af;
  border-left: 4px solid #3b82f6;
}

.racing-card h3 { color: #c0392b; }
.shooter-card h3 { color: #2980b9; }
.memory-card h3 { color: #27ae60; }
</style>
