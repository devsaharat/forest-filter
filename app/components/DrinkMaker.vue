<template>
  <div v-if="drink" class="drink-maker">
    <!-- Header -->
    <div class="dm-header">
      <v-icon :color="drink.color" size="26">{{ drink.icon }}</v-icon>
      <span class="dm-title">{{ drink.name }}</span>
    </div>

    <!-- Cup visual -->
    <div class="cup-wrap">
      <div class="cup">
        <div
          class="cup-liquid"
          :style="{ height: overallProgress + '%', backgroundColor: drink.color }"
        />
        <!-- Steam wisps -->
        <div v-if="overallProgress > 55" class="steam">
          <span v-for="n in 3" :key="n" class="wisp" :style="{ animationDelay: n * 0.35 + 's' }" />
        </div>
      </div>
      <!-- Cup handle -->
      <div class="cup-handle" />
    </div>

    <!-- Step progress dots -->
    <div class="steps-row">
      <div
        v-for="(step, i) in drink.steps"
        :key="i"
        class="step-pip"
        :class="{ done: i < currentStep, active: i === currentStep }"
      >
        <v-icon size="15" :color="i <= currentStep ? 'white' : '#c8c0b4'">
          {{ i < currentStep ? 'mdi-check' : step.icon }}
        </v-icon>
      </div>
    </div>

    <!-- Active step interaction -->
    <template v-if="currentStepData && !allDone">
      <p class="step-label">{{ currentStepData.instruction }}</p>

      <!-- TAP interaction -->
      <div v-if="currentStepData.action === 'tap'" class="interaction">
        <v-btn
          class="act-btn tap-btn"
          rounded="xl"
          size="large"
          color="primary"
          @click="handleTap"
        >
          <v-icon class="mr-2">{{ currentStepData.icon }}</v-icon>
          Tap {{ tapCount }}/{{ currentStepData.amount }}
        </v-btn>
      </div>

      <!-- HOLD interaction -->
      <div v-if="currentStepData.action === 'hold'" class="interaction">
        <v-btn
          class="act-btn hold-btn"
          rounded="xl"
          size="large"
          :color="isHolding ? 'accent' : 'primary'"
          @mousedown="startHold"
          @mouseup="endHold"
          @mouseleave="endHold"
          @touchstart.prevent="startHold"
          @touchend.prevent="endHold"
        >
          <v-icon class="mr-2">{{ currentStepData.icon }}</v-icon>
          {{ isHolding ? 'Holding…' : 'Press & Hold' }}
        </v-btn>
        <v-progress-linear
          :model-value="holdProgress"
          color="accent"
          height="8"
          rounded
          class="mt-3 hold-bar"
        />
      </div>
    </template>

    <!-- Serve prompt -->
    <div v-if="allDone" class="serve-area">
      <p class="ready-text">✨ Drink is ready! ✨</p>
      <v-btn
        class="act-btn serve-btn"
        rounded="xl"
        size="large"
        color="success"
        @click="$emit('serve')"
      >
        <v-icon class="mr-2">mdi-hand-wave</v-icon>
        Serve
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import type { Drink } from '~/stores/drinks'

const props = defineProps<{ drink: Drink }>()
const emit = defineEmits<{ complete: []; serve: [] }>()

const currentStep = ref(0)
const tapCount = ref(0)
const holdProgress = ref(0)
const isHolding = ref(false)
const allDone = ref(false)

let holdTimer: ReturnType<typeof setInterval> | null = null
let decayTimer: ReturnType<typeof setInterval> | null = null

const currentStepData = computed(() =>
  currentStep.value < props.drink.steps.length
    ? props.drink.steps[currentStep.value]
    : null,
)

const overallProgress = computed(() => {
  if (allDone.value) return 100
  const total = props.drink.steps.length
  const done = currentStep.value
  let frac = 0
  if (currentStepData.value) {
    frac = currentStepData.value.action === 'tap'
      ? tapCount.value / currentStepData.value.amount
      : holdProgress.value / 100
  }
  return ((done + frac) / total) * 100
})

function clearTimers() {
  if (holdTimer) { clearInterval(holdTimer); holdTimer = null }
  if (decayTimer) { clearInterval(decayTimer); decayTimer = null }
}

function advanceStep() {
  clearTimers()
  tapCount.value = 0
  holdProgress.value = 0
  currentStep.value++
  if (currentStep.value >= props.drink.steps.length) {
    allDone.value = true
    emit('complete')
  }
}

function handleTap() {
  if (!currentStepData.value || currentStepData.value.action !== 'tap') return
  tapCount.value++
  if (tapCount.value >= currentStepData.value.amount) {
    setTimeout(advanceStep, 180)
  }
}

function startHold() {
  if (!currentStepData.value || currentStepData.value.action !== 'hold') return
  if (decayTimer) { clearInterval(decayTimer); decayTimer = null }
  isHolding.value = true
  const totalMs = currentStepData.value.amount
  const tick = 40
  const inc = (tick / totalMs) * 100
  holdTimer = setInterval(() => {
    holdProgress.value = Math.min(holdProgress.value + inc, 100)
    if (holdProgress.value >= 100) {
      endHold()
      setTimeout(advanceStep, 180)
    }
  }, tick)
}

function endHold() {
  isHolding.value = false
  if (holdTimer) { clearInterval(holdTimer); holdTimer = null }
  if (holdProgress.value > 0 && holdProgress.value < 100) {
    decayTimer = setInterval(() => {
      holdProgress.value = Math.max(holdProgress.value - 1.5, 0)
      if (holdProgress.value <= 0 && decayTimer) { clearInterval(decayTimer); decayTimer = null }
    }, 40)
  }
}

watch(() => props.drink.id, () => {
  clearTimers()
  currentStep.value = 0
  tapCount.value = 0
  holdProgress.value = 0
  isHolding.value = false
  allDone.value = false
})

onUnmounted(clearTimers)
</script>

<style scoped>
.drink-maker {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 22px 24px 26px;
  background: rgba(255, 249, 240, 0.96);
  border-radius: 26px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.13);
  backdrop-filter: blur(12px);
  max-width: 320px;
  width: 90vw;
  animation: maker-in 0.4s ease-out;
}

@keyframes maker-in {
  from { opacity: 0; transform: scale(0.94) translateY(10px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}

.dm-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dm-title {
  font-size: 17px;
  font-weight: 800;
  color: var(--cafe-text, #4A3728);
}

/* --- Cup --- */
.cup-wrap {
  position: relative;
  width: 78px;
  height: 90px;
}

.cup {
  position: absolute;
  left: 4px;
  width: 58px;
  height: 76px;
  background: #F5F0E6;
  border: 3px solid #D4C5AE;
  border-radius: 4px 4px 14px 14px;
  overflow: hidden;
}

.cup-handle {
  position: absolute;
  right: 0;
  top: 18px;
  width: 16px;
  height: 28px;
  border: 3px solid #D4C5AE;
  border-left: none;
  border-radius: 0 10px 10px 0;
  background: transparent;
}

.cup-liquid {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  transition: height 0.3s ease;
  border-radius: 0 0 11px 11px;
}

.steam {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 7px;
}

.wisp {
  display: block;
  width: 2px;
  height: 14px;
  background: rgba(190, 185, 175, 0.45);
  border-radius: 1px;
  animation: rise 1.4s ease-out infinite;
}

@keyframes rise {
  0%   { transform: translateY(0) scaleX(1); opacity: 0.5; }
  100% { transform: translateY(-18px) scaleX(1.6); opacity: 0; }
}

/* --- Step pips --- */
.steps-row {
  display: flex;
  gap: 10px;
}

.step-pip {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #E8E0D2;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.step-pip.done {
  background: var(--cafe-green, #4A7A3A);
}

.step-pip.active {
  background: var(--cafe-gold, #E8B86D);
  box-shadow: 0 0 14px rgba(232, 182, 109, 0.45);
  animation: pip-glow 2.2s ease-in-out infinite;
}

@keyframes pip-glow {
  0%, 100% { box-shadow: 0 0 10px rgba(232, 182, 109, 0.35); }
  50%      { box-shadow: 0 0 18px rgba(232, 182, 109, 0.55); }
}

/* --- Labels & buttons --- */
.step-label {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--cafe-text, #4A3728);
  margin: 0;
}

.interaction {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.act-btn {
  min-width: 180px;
  font-weight: 800;
  letter-spacing: 0.3px;
  font-family: 'Nunito', sans-serif;
  text-transform: none;
}

.hold-bar {
  max-width: 200px;
}

.serve-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  animation: pop-in 0.45s ease-out;
}

@keyframes pop-in {
  0%   { opacity: 0; transform: scale(0.9); }
  60%  { transform: scale(1.06); }
  100% { opacity: 1; transform: scale(1); }
}

.ready-text {
  font-size: 15px;
  font-weight: 800;
  color: var(--cafe-gold, #E8B86D);
  margin: 0;
}
</style>
