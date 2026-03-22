<template>
  <div class="cafe-scene">
    <!-- Sky gradient -->
    <!-- <div class="sky" /> -->

    <!-- Far tree layer -->
    <!-- <div class="trees-far">
      <div
        v-for="n in 9"
        :key="'far-' + n"
        class="tree-canopy"
        :style="farTreeStyle(n)"
      />
    </div> -->

    <!-- Near tree layer -->
    <!-- <div class="trees-near">
      <div
        v-for="n in 6"
        :key="'near-' + n"
        class="tree-canopy"
        :style="nearTreeStyle(n)"
      />
    </div> -->

    <!-- Sunlight rays -->
    <div class="sunrays">
      <div
        v-for="n in 5"
        :key="'ray-' + n"
        class="ray"
        :style="rayStyle(n)"
      />
    </div>

    <!-- Floating dust particles -->
    <div class="particles">
      <div
        v-for="n in 15"
        :key="'p-' + n"
        class="particle"
        :style="particleStyle(n)"
      />
    </div>

    <!-- Falling leaves -->
    <div class="leaves">
      <div
        v-for="n in 5"
        :key="'leaf-' + n"
        class="leaf"
        :style="leafStyle(n)"
      >
       <v-icon color="#4A7A3A">mdi-leaf</v-icon>
      </div>
    </div>

    <!-- Wooden counter -->
    <!-- <div class="counter">
      <div class="counter-top" />
      <div class="counter-front"> -->
        <!-- Decorative planks -->
        <!-- <div class="plank" v-for="n in 6" :key="'plank-' + n" />
      </div> -->

      <!-- Counter decorations -->
      <!-- <div v-if="hasDecoration('plant')" class="counter-deco deco-plant">
        <v-icon size="30" color="#4A7A3A">mdi-flower</v-icon>
      </div>
      <div v-if="hasDecoration('lamp')" class="counter-deco deco-lamp">
        <div class="lamp-glow" />
        <v-icon size="30" color="#E8B86D">mdi-lamp</v-icon>
      </div>
    </div> -->

    <!-- Table decoration (on the floor area) -->
    <!-- <div v-if="hasDecoration('table')" class="floor-deco floor-table">
      <v-icon size="28" color="#8B6F4E">mdi-table</v-icon>
    </div> -->

    <!-- Content slot (customers, drink maker, UI) -->
    <div class="scene-content">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'

const game = useGameStore()

function hasDecoration(id: string): boolean {
  return game.decorations.some(d => d.id === id && d.placed)
}

function farTreeStyle(n: number) {
  const left = (n / 10) * 100 + Math.sin(n * 5.7) * 4
  const size = 45 + Math.sin(n * 3.2) * 18
  const hue = 115 + Math.sin(n * 4) * 12
  const light = 18 + Math.sin(n * 6.1) * 5
  return {
    left: `${left}%`,
    width: `${size}px`,
    height: `${size * 1.5}px`,
    backgroundColor: `hsl(${hue}, 42%, ${light}%)`,
  }
}

function nearTreeStyle(n: number) {
  const left = (n / 7) * 100 + Math.sin(n * 3.8) * 6
  const size = 65 + Math.sin(n * 2.9) * 25
  const hue = 105 + Math.sin(n * 5.3) * 15
  const light = 25 + Math.sin(n * 4.2) * 6
  return {
    left: `${left}%`,
    width: `${size}px`,
    height: `${size * 1.4}px`,
    backgroundColor: `hsl(${hue}, 48%, ${light}%)`,
  }
}

function rayStyle(n: number) {
  return {
    left: `${10 + n * 18}%`,
    width: `${30 + n * 12}px`,
    animationDelay: `${n * 1.8}s`,
  }
}

function particleStyle(n: number) {
  const left = (Math.sin(n * 2.7) * 0.45 + 0.5) * 100
  const bottom = Math.random() * 50 + 10
  const size = 2 + Math.sin(n * 1.3) * 2
  return {
    left: `${left}%`,
    bottom: `${bottom}%`,
    width: `${size}px`,
    height: `${size}px`,
    animationDelay: `${n * 0.9}s`,
    animationDuration: `${7 + Math.sin(n * 1.7) * 4}s`,
  }
}

function leafStyle(n: number) {
  return {
    left: `${8 + n * 20}%`,
    animationDelay: `${n * 3.5 + Math.sin(n) * 2}s`,
    animationDuration: `${13 + Math.sin(n * 2.3) * 5}s`,
    fontSize: `${11 + Math.sin(n * 4) * 5}px`,
  }
}
</script>

<style scoped>
.cafe-scene {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  user-select: none;
  background-image: url("../assets/counter-service.png");
  background-size: cover;
}

.sky {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    #DFC89A 0%,
    #EDD8B0 10%,
    #F5E2C4 25%,
    #FDF0D8 45%,
    #FDF6EC 65%,
    #E8DCC8 100%
  );
}

/* --- Trees --- */
.trees-far {
  position: absolute;
  bottom: 40%;
  left: 0;
  right: 0;
  height: 28%;
  z-index: 1;
}

.trees-near {
  position: absolute;
  bottom: 36%;
  left: 0;
  right: 0;
  height: 34%;
  z-index: 2;
}

.tree-canopy {
  position: absolute;
  bottom: 0;
  border-radius: 50% 50% 8% 8%;
  transform: translateX(-50%);
}

/* --- Sun rays --- */
.sunrays {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
}

.ray {
  position: absolute;
  top: 0;
  height: 65%;
  background: linear-gradient(
    180deg,
    rgba(255, 230, 150, 0.18) 0%,
    rgba(255, 230, 150, 0.05) 60%,
    transparent 100%
  );
  transform: skewX(-4deg);
  animation: sunray-pulse 7s ease-in-out infinite;
}

@keyframes sunray-pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* --- Particles --- */
.particles {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.particle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 220, 150, 0.55);
  animation: float-particle linear infinite;
}

@keyframes float-particle {
  0% { transform: translateY(0) translateX(0); opacity: 0; }
  15% { opacity: 0.6; }
  85% { opacity: 0.15; }
  100% { transform: translateY(-55vh) translateX(25px); opacity: 0; }
}

/* --- Leaves --- */
.leaves {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
}

.leaf {
  position: absolute;
  top: -24px;
  animation: drift-leaf linear infinite;
  opacity: 0;
}

@keyframes drift-leaf {
  0% { transform: translateY(0) translateX(0) rotate(0deg); opacity: 0; }
  8% { opacity: 0.65; }
  85% { opacity: 0.35; }
  100% { transform: translateY(105vh) translateX(70px) rotate(400deg); opacity: 0; }
}

/* --- Counter --- */
.counter {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 36%;
  z-index: 6;
}

.counter-top {
  position: absolute;
  top: 0;
  left: 4%;
  right: 4%;
  height: 14px;
  background: linear-gradient(90deg, #B89C6E, #D4B888, #C4A87A, #B89C6E);
  border-radius: 7px 7px 0 0;
  box-shadow: 0 -3px 10px rgba(0, 0, 0, 0.08);
}

.counter-front {
  position: absolute;
  top: 14px;
  left: 4%;
  right: 4%;
  bottom: 0;
  background: linear-gradient(
    180deg,
    #B89868 0%,
    #A68858 15%,
    #967848 40%,
    #8B6F4E 70%,
    #7A6040 100%
  );
  border-radius: 0 0 8px 8px;
  overflow: hidden;
}

.plank {
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: rgba(0, 0, 0, 0.06);
}

.plank:nth-child(1) { top: 16%; }
.plank:nth-child(2) { top: 33%; }
.plank:nth-child(3) { top: 50%; }
.plank:nth-child(4) { top: 66%; }
.plank:nth-child(5) { top: 83%; }
.plank:nth-child(6) { top: 95%; }

/* --- Counter decorations --- */
.counter-deco {
  position: absolute;
  z-index: 7;
  top: -30px;
}

.deco-plant {
  left: 12%;
  animation: gentle-bob 4.5s ease-in-out infinite;
}

.deco-lamp {
  right: 12%;
}

.lamp-glow {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 60px;
  background: radial-gradient(circle, rgba(232, 182, 109, 0.25) 0%, transparent 70%);
  border-radius: 50%;
  animation: lamp-pulse 3.5s ease-in-out infinite;
}

@keyframes lamp-pulse {
  0%, 100% { opacity: 0.7; transform: translateX(-50%) scale(1); }
  50% { opacity: 1; transform: translateX(-50%) scale(1.1); }
}

@keyframes gentle-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

/* --- Floor deco --- */
.floor-deco {
  position: absolute;
  z-index: 5;
}

.floor-table {
  bottom: 38%;
  left: 50%;
  transform: translateX(-50%);
  opacity: 0.7;
}

/* --- Content overlay --- */
.scene-content {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
}
</style>
