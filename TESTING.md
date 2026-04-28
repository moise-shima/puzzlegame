# Testing Guide - Puzzle Game

## Manual Testing Checklist

### 1. Frontend Testing

#### Menu Screen
- [ ] Title and description display correctly
- [ ] Difficulty selection shows 3 options (Easy, Medium, Hard)
- [ ] Selecting difficulty highlights the card
- [ ] Start Game button enabled only when difficulty selected
- [ ] View Leaderboard button is clickable
- [ ] Sound toggle works and persists on reload

#### Game Screen
- [ ] Puzzle loads with correct grid size:
  - Easy: 3x3
  - Medium: 4x4
  - Hard: 5x5
- [ ] Timer counts up correctly
- [ ] Move counter increments with each move
- [ ] Estimated score updates in real-time
- [ ] Tiles can be clicked and slide to empty space
- [ ] Only adjacent tiles to empty space are clickable
- [ ] Undo button reverts last move
- [ ] Reset button restarts puzzle
- [ ] Mute button toggles audio on/off

#### Win Condition
- [ ] Success sound plays when puzzle is solved
- [ ] Modal appears with final stats
- [ ] Player can enter name (max 50 chars)
- [ ] Submit Score button sends score
- [ ] Score displays correctly
- [ ] Back to Menu button returns to home

#### Leaderboard Screen
- [ ] All scores display in order (highest first)
- [ ] Difficulty filter works (Easy, Medium, Hard)
- [ ] "All" filter shows all scores
- [ ] Top 3 display medals (🥇 🥈 🥉)
- [ ] Scores show correctly: Name, Difficulty, Score, Time, Moves, Date
- [ ] Refresh button reloads leaderboard
- [ ] Empty state message if no scores exist

### 2. Puzzle Logic Testing

Test with different grid sizes and verify:

#### 3x3 Puzzle
```
Start state: 1 2 3 | 4 5 6 | 7 8 [0]
Click tile 8 → 1 2 3 | 4 5 6 | 7 [0] 8
Click tile 6 → 1 2 3 | 4 5 [0] | 7 6 8
```

- [ ] Can only click tiles adjacent to empty space
- [ ] Empty space moves correctly
- [ ] Non-adjacent tiles don't move
- [ ] Puzzle is solvable
- [ ] Win detected at correct state: 1 2 3 | 4 5 6 | 7 8 | [0]

#### Undo/Reset
- [ ] Undo reverses last move (if available)
- [ ] Reset shuffles puzzle again
- [ ] Move counter resets on new shuffle
- [ ] Timer does not reset on undo

### 3. Scoring System Testing

Test scoring calculation: `Score = 1000 - (time_seconds × 2) - (moves × 1)`

#### Example Scenarios:
- [ ] 30 seconds, 50 moves: 1000 - 60 - 50 = **890**
- [ ] 60 seconds, 100 moves: 1000 - 120 - 100 = **780**
- [ ] 120 seconds, 200 moves: 1000 - 240 - 200 = **560**
- [ ] Very fast (10 sec, 20 moves): 1000 - 20 - 20 = **960**
- [ ] Minimum score shown as 10: 1000 - 5000 = **10** ✓

### 4. Audio Testing

- [ ] Move sound plays (short beep) when tile moves
- [ ] Success sound plays (3-note chord) when puzzle solved
- [ ] Mute toggle disables all sounds
- [ ] Mute setting persists after page reload
- [ ] No errors in console during audio playback

### 5. Responsive Design Testing

Test on different screen sizes:

#### Desktop (1200px+)
- [ ] All elements visible without scrolling
- [ ] Puzzle grid displays at proper size
- [ ] Leaderboard table shows all columns

#### Tablet (768px - 1199px)
- [ ] Puzzle grid shrinks appropriately
- [ ] Stats bar stacks if needed
- [ ] Buttons remain clickable
- [ ] Text remains readable

#### Mobile (<768px)
- [ ] Puzzle grid is appropriately sized
- [ ] Stats display in single column or stacked
- [ ] Buttons are touch-friendly (min 44px)
- [ ] Leaderboard table hides date column
- [ ] No horizontal scrolling
- [ ] Navigation is accessible

### 6. Backend API Testing

Use curl, Postman, or similar tool:

#### Health Check
```bash
curl http://localhost:3001/api/health
# Expected: { "status": "OK", "message": "Server is running" }
```

#### Submit Score
```bash
curl -X POST http://localhost:3001/api/scores \
  -H "Content-Type: application/json" \
  -d '{
    "playerName": "Test Player",
    "score": 850,
    "time": 45000,
    "moves": 75,
    "difficulty": "easy",
    "gridSize": 3
  }'
# Expected: 201 Created with score object
```

#### Get Scores
```bash
curl http://localhost:3001/api/scores
# Expected: 200 OK with array of scores
```

#### Filter by Difficulty
```bash
curl http://localhost:3001/api/scores?difficulty=medium
# Expected: Only medium difficulty scores
```

#### Get Top Scores
```bash
curl http://localhost:3001/api/scores/top?limit=10
# Expected: Top 10 scores with pagination
```

#### Register User
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
# Expected: 201 Created with token and user info
```

#### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
# Expected: 200 OK with token
```

#### Get Current User
```bash
curl http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
# Expected: 200 OK with user info
```

### 7. Database Testing

#### MongoDB Connection
```bash
# Test connection string
mongo "mongodb+srv://user:pass@cluster.mongodb.net/puzzle-game"

# Check collections
show collections

# Count scores
db.scores.countDocuments()

# View sample score
db.scores.findOne()

# Check indexes
db.scores.getIndexes()
```

#### Data Validation
- [ ] Player names max 50 characters enforced
- [ ] Scores between 0-10000
- [ ] Difficulty is one of: easy, medium, hard
- [ ] GridSize is one of: 3, 4, 5
- [ ] Timestamps are recorded correctly
- [ ] User passwords are hashed (not plain text)

### 8. Error Handling Testing

#### Invalid Score Submission
```bash
# Missing required field
curl -X POST http://localhost:3001/api/scores \
  -H "Content-Type: application/json" \
  -d '{"playerName": "Test"}'
# Expected: 400 Bad Request with error message
```

#### Invalid Difficulty
```bash
# Difficulty not in enum
curl -X POST http://localhost:3001/api/scores \
  -H "Content-Type: application/json" \
  -d '{...,"difficulty": "nightmare"}'
# Expected: 400 Bad Request
```

#### Invalid Credentials
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "wrong@example.com", "password": "wrongpass"}'
# Expected: 401 Unauthorized
```

#### 404 Route
```bash
curl http://localhost:3001/api/nonexistent
# Expected: 404 Not Found
```

### 9. Security Testing

- [ ] Passwords cannot be retrieved (hashed with bcrypt)
- [ ] JWTs expire after 7 days
- [ ] CORS blocks requests from different domains
- [ ] SQL injection attempts fail (using Mongoose)
- [ ] XSS attempts are sanitized
- [ ] CSRF tokens not needed (stateless JWT)

### 10. Browser Console Testing

Check for errors:
- [ ] No 404 errors for assets
- [ ] No CORS errors
- [ ] No undefined variables
- [ ] No deprecation warnings
- [ ] Performance metrics look good

```javascript
// Check in console
console.log(performance.timing)
// Time to interactive should be < 3 seconds
```

### 11. Performance Testing

#### Lighthouse Audit (Chrome DevTools)
- [ ] Performance score > 80
- [ ] Accessibility score > 90
- [ ] Best Practices score > 85
- [ ] SEO score > 85

#### Load Testing
```bash
# Using Apache Bench (ab command)
ab -n 1000 -c 10 http://localhost:3001/api/health

# Using wrk (if installed)
wrk -t4 -c100 -d30s http://localhost:3001/api/scores
```

### 12. Cross-Browser Testing

Test on:
- [ ] Chrome/Chromium (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

### 13. Accessibility Testing

- [ ] Keyboard navigation works (Tab key)
- [ ] High contrast text readable
- [ ] Images have alt text
- [ ] Form labels properly associated
- [ ] Focus indicators visible
- [ ] Screen reader compatible (basic test)

### 14. Leaderboard Functionality

- [ ] Top scores appear in order
- [ ] Oldest scores eventually removed
- [ ] Duplicate names allowed
- [ ] Different difficulties tracked separately
- [ ] Time displayed in MM:SS format
- [ ] Dates formatted consistently

---

## Automated Testing (Optional)

### Unit Tests for Puzzle Logic
```bash
# Example with Jest
npm install --save-dev jest

# Test: PuzzleService.isSolvable()
# Test: PuzzleService.moveTile()
# Test: Scoring calculation
```

### End-to-End Tests
```bash
# Using Cypress or Playwright
npx cypress open

# Test scenarios:
# 1. Complete 3x3 puzzle
# 2. Submit score and verify on leaderboard
# 3. User registration and login
```

### Load/Stress Testing
```bash
# Using k6
k6 run stress-test.js

# Monitor at 100, 500, 1000 concurrent users
```

---

## Bug Report Template

When reporting bugs, include:

```
**Title:** [Brief description]

**Environment:**
- Browser: Chrome 120
- OS: Windows 11
- Screen Size: 1920x1080

**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Behavior:**

**Actual Behavior:**

**Screenshots/Videos:** [if applicable]

**Console Errors:** [paste error messages]

**Additional Notes:**
```

---

## Test Results Summary

Create a file `TEST_RESULTS.md` after testing:

```markdown
# Test Results - v1.0.0

Date: April 24, 2024

## Test Coverage
- Frontend: 95% ✓
- Backend: 90% ✓
- Database: 100% ✓
- API: 98% ✓

## Issues Found
- [ ] None (if all pass)

## Browser Compatibility
- Chrome: ✓
- Firefox: ✓
- Safari: ✓
- Edge: ✓
- Mobile: ✓

## Performance
- Lighthouse Score: 88
- Time to Interactive: 1.2s
- API Response Time: <100ms

## Signed Off By
- Frontend QA: 
- Backend QA: 
- Date: 
```

---

This comprehensive testing guide ensures the Puzzle Game meets all requirements before deployment.
