---
clientDir: .
buildCommand: npm run build
distDir: dist
canDie: false
hasScore: true
rewards: false
badges: false
leaderboards:
  - id: highest_rarity
    label: Mayor rareza descubierta (1 en X)
    order: desc
    mode: best
    format: compact
    reset: none
  - id: accumulated_coins
    label: Monedas acumuladas
    order: desc
    mode: sum
    format: compact
    reset: none
---
