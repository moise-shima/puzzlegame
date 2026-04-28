<template>
  <div class="hub-view">
    <div class="hero">
      <h1>Arcade Hub</h1>
      <p class="subtitle">Pick your game. Beat the high score. Own the leaderboard.</p>
    </div>

    <div class="games-grid">
      <div class="game-card" @click="$router.push('/racing')">
        <div class="game-icon racing-bg">🏎️</div>
        <h3>Turbo Drift</h3>
        <p>Top-down racing with realistic drift physics. Three tracks, lap records, and tight corners.</p>
        <span class="tag">Racing</span>
      </div>

      <div class="game-card" @click="$router.push('/shooter')">
        <div class="game-icon shooter-bg">🚀</div>
        <h3>Star Blaster</h3>
        <p>Wave-based space shooter. Power-ups, boss battles, and explosive chain reactions.</p>
        <span class="tag">Arcade</span>
      </div>

      <div class="game-card" @click="$router.push('/memory')">
        <div class="game-icon memory-bg">🧠</div>
        <h3>Mind Match</h3>
        <p>Memory card game with progressive difficulty. Match fast, combo multipliers, beat the clock.</p>
        <span class="tag">Puzzle</span>
      </div>
    </div>

    <div class="quick-links">
      <router-link to="/leaderboard" class="quick-link">🏆 Leaderboard</router-link>
      <router-link to="/how-to-play" class="quick-link">📖 How to Play</router-link>
      <router-link to="/profile" class="quick-link">👤 Profile</router-link>
    </div>
  </div>
</template>

<style scoped>
.hub-view {
  padding: 40px 24px;
  max-width: 1100px;
  margin: 0 auto;
  animation: fadeIn 0.5s ease;
}

.hero {
  text-align: center;
  margin-bottom: 48px;
}

.hero h1 {
  font-size: 3rem;
  color: white;
  text-shadow: 0 4px 20px rgba(0,0,0,0.3);
  margin-bottom: 12px;
  letter-spacing: 2px;
}

.subtitle {
  color: rgba(255,255,255,0.85);
  font-size: 1.15rem;
  max-width: 500px;
  margin: 0 auto;
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.game-card {
  background: rgba(255,255,255,0.95);
  border-radius: 16px;
  padding: 28px;
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}

.game-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 16px 40px rgba(0,0,0,0.18);
}

.game-icon {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  margin-bottom: 16px;
}

.racing-bg { background: linear-gradient(135deg, #ff6b6b, #feca57); }
.shooter-bg { background: linear-gradient(135deg, #48dbfb, #0abde3); }
.memory-bg { background: linear-gradient(135deg, #1dd1a1, #10ac84); }

.game-card h3 {
  font-size: 1.35rem;
  margin-bottom: 8px;
  color: var(--text-dark);
}

.game-card p {
  color: var(--text-light);
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 14px;
}

.tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  background: var(--primary-color);
  color: white;
  font-size: 0.8rem;
  font-weight: 700;
}

.quick-links {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

.quick-link {
  padding: 12px 24px;
  background: rgba(255,255,255,0.15);
  border-radius: 10px;
  color: white;
  text-decoration: none;
  font-weight: 600;
  backdrop-filter: blur(4px);
  transition: background 0.2s;
}

.quick-link:hover {
  background: rgba(255,255,255,0.3);
}

@media (max-width: 600px) {
  .hero h1 { font-size: 2.2rem; }
  .games-grid { grid-template-columns: 1fr; }
}
</style>
