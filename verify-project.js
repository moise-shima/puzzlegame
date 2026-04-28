#!/usr/bin/env node

/**
 * Puzzle Game - Project Verification Script
 * Verifies all files and dependencies are in place
 */

const fs = require('fs');
const path = require('path');

const REQUIRED_FILES = {
  root: [
    'README.md',
    'QUICKSTART.md',
    'DEPLOYMENT.md',
    'TESTING.md',
    'PROJECT_SUMMARY.md',
    'FILE_INVENTORY.md',
    'START_HERE.md',
    'DEVELOPER_ROADMAP.md',
    'INDEX.md',
    '.gitignore',
    'setup.bat',
    'setup.sh'
  ],
  client: [
    'package.json',
    'vite.config.js',
    'index.html',
    '.env',
    '.gitignore',
    'src/main.js',
    'src/App.vue',
    'src/config.js',
    'src/style.css',
    'src/views/MenuView.vue',
    'src/views/GameView.vue',
    'src/views/LeaderboardView.vue',
    'src/services/api.js',
    'src/services/audioService.js',
    'src/services/puzzleService.js',
    'src/stores/gameStore.js'
  ],
  server: [
    'package.json',
    'README.md',
    '.env',
    '.env.example',
    'src/server.js',
    'src/models/Score.js',
    'src/models/User.js',
    'src/routes/scores.js',
    'src/routes/auth.js',
    'src/middleware/auth.js',
    'src/middleware/validation.js'
  ]
};

function checkFiles() {
  console.log('🔍 Verifying Puzzle Game Project Structure...\n');
  
  let allGood = true;
  let totalFiles = 0;
  let foundFiles = 0;
  
  // Check root files
  console.log('📄 Root Files:');
  for (const file of REQUIRED_FILES.root) {
    totalFiles++;
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`  ✅ ${file}`);
      foundFiles++;
    } else {
      console.log(`  ❌ ${file}`);
      allGood = false;
    }
  }
  
  console.log('\n📁 Frontend Files (client/):');
  for (const file of REQUIRED_FILES.client) {
    totalFiles++;
    const filePath = path.join(__dirname, 'client', file);
    if (fs.existsSync(filePath)) {
      console.log(`  ✅ ${file}`);
      foundFiles++;
    } else {
      console.log(`  ❌ ${file}`);
      allGood = false;
    }
  }
  
  console.log('\n🔌 Backend Files (server/):');
  for (const file of REQUIRED_FILES.server) {
    totalFiles++;
    const filePath = path.join(__dirname, 'server', file);
    if (fs.existsSync(filePath)) {
      console.log(`  ✅ ${file}`);
      foundFiles++;
    } else {
      console.log(`  ❌ ${file}`);
      allGood = false;
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log(`\n📊 Results: ${foundFiles}/${totalFiles} files found\n`);
  
  if (allGood) {
    console.log('✅ All files are in place!');
    console.log('\n🚀 Next steps:');
    console.log('  1. Read START_HERE.md');
    console.log('  2. Run setup script (setup.bat or setup.sh)');
    console.log('  3. Start backend: cd server && npm run dev');
    console.log('  4. Start frontend: cd client && npm run dev');
    console.log('  5. Open http://localhost:5173\n');
    process.exit(0);
  } else {
    console.log('❌ Some files are missing!');
    console.log('\nPlease check the project structure and try again.\n');
    process.exit(1);
  }
}

checkFiles();
