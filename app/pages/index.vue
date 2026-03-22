<template>
  <div>
    <!-- ══════════════  LANDING PAGE  ══════════════ -->
    <Transition name="screen">
      <div v-if="!game.started" class="landing-root">
        <div class="land-rays">
          <div
            v-for="n in 6" :key="'lr-' + n" class="land-ray"
            :style="{ left: `${8+n*14}%`, width: `${28+n*8}px`, animationDelay: `${n*1.6}s` }"
          />
        </div>
        <div class="land-particles">
          <div v-for="n in 18" :key="'lp-' + n" class="land-particle" :style="landParticle(n)" />
        </div>
        <div class="land-leaves">
          <div
            v-for="n in 6" :key="'ll-' + n" class="land-leaf"
            :style="{ left:`${6+n*16}%`, animationDelay:`${n*2.8+Math.sin(n)*1.5}s`, animationDuration:`${12+Math.sin(n*2)*4}s`, fontSize:`${12+Math.sin(n*3)*4}px` }"
          ><v-icon color="#4A7A3A">mdi-leaf</v-icon></div>
        </div>

        <!-- CTA card -->
        <div class="land-panel">
          <div class="land-logo">
            <div class="logo-icons">
              <v-icon color="#4A7A3A" size="22">mdi-pine-tree</v-icon>
              <v-icon color="#E8B86D" size="32">mdi-coffee</v-icon>
              <v-icon color="#4A7A3A" size="22">mdi-pine-tree</v-icon>
            </div>
            <h1 class="land-title">Forest Filter</h1>
            <p class="land-sub">A hidden café deep in the magical forest</p>
          </div>

          <!-- Returning player stats -->
          <div v-if="game.totalServed > 0" class="land-stats">
            <div class="stat-pill">
              <v-icon size="14" color="#E8B86D">mdi-circle-multiple</v-icon>
              <span>{{ game.coins }} coins</span>
            </div>
            <div class="stat-pill">
              <v-icon size="14" color="#8B6F4E">mdi-coffee</v-icon>
              <span>{{ game.totalServed }} served</span>
            </div>
          </div>

          <p class="land-flavour">
            "Somewhere between the oak and the mist, a warm light glows.<br>
            The scent of coffee drifts through the trees."
          </p>

          <v-btn class="land-btn" rounded="xl" size="x-large" color="primary" elevation="0" @click="startGame">
            <v-icon start size="20">mdi-door-open</v-icon>
            {{ game.totalServed > 0 ? 'Return to the Café' : 'Open the Café' }}
          </v-btn>

          <p class="land-tagline">No rush · No stress · Just warmth.</p>
        </div>
      </div>
    </Transition>

    <!-- ══════════════  GAME SCREEN (Counter Service)  ══════════════ -->
    <Transition name="screen">
      <div v-if="game.started" class="game-root">
        <CafeScene>
          <!-- full layout inside scene -->
          <div class="cs-layout">

            <!-- ── CUSTOMER QUEUE ── -->
            <div class="cs-queue-wrap">
              <TransitionGroup name="cq" tag="div" class="cs-queue">
                <div
                  v-for="c in game.activeCustomers"
                  :key="c.id"
                  class="cs-customer"
                  :class="{
                    'cs-customer--selected': game.selectedCustomer?.id === c.id,
                    'cs-customer--busy': game.phase === 'making' || game.phase === 'serving',
                  }"
                  @click="onSelectCustomer(c)"
                >
                  <div class="cs-avatar" :class="'cs-avatar--' + c.type">
                    <v-icon :color="avatarColor(c.type)" size="26">{{ avatarIcon(c.type) }}</v-icon>
                    <span class="cs-mood">
                      <v-icon size="11" color="white">{{ moodIcon(c.mood) }}</v-icon>
                    </span>
                  </div>
                  <span class="cs-name">{{ c.name }}</span>
                  <Transition name="bubble">
                    <div v-if="game.phase === 'idle' || game.selectedCustomer?.id === c.id" class="cs-bubble">
                      <p>{{ c.dialogue }}</p>
                    </div>
                  </Transition>
                  <Transition name="badge">
                    <div v-if="game.selectedCustomer?.id === c.id" class="cs-order-badge">
                      <v-icon size="11" color="white">mdi-coffee</v-icon>
                      {{ drinkName(c.wantedDrink) }}
                    </div>
                  </Transition>
                </div>
              </TransitionGroup>

              <Transition name="hint">
                <div v-if="game.activeCustomers.length === 0" class="cs-empty">
                  <v-icon size="26" color="#C4B8A6">mdi-coffee-outline</v-icon>
                  <span>Waiting for guests…</span>
                </div>
              </Transition>
            </div>

            <!-- ── COUNTER BAR ── -->
            <div class="cs-counter-bar">
              <div class="cs-counter-inner">

                <!-- Pickup / DrinkMaker window -->
                <div class="cs-window">
                  <Transition name="wmaker">
                    <div v-if="game.phase === 'making' || game.phase === 'serving'" class="cs-maker-wrap" key="maker">
                      <DrinkMaker
                        v-if="currentDrink"
                        :drink="currentDrink"
                        @complete="onDrinkComplete"
                        @serve="onServe"
                      />
                    </div>
                    <div v-else class="cs-window-idle" key="idle">
                      <div class="window-frame">
                        <v-icon size="36" color="#C4B8A6">mdi-coffee-maker-outline</v-icon>
                        <span class="window-hint">{{
                          game.phase === 'idle' ? 'Select a guest to take their order'
                          : game.phase === 'ordering' ? 'Choose a drink below ↓'
                          : game.phase === 'feedback' ? '☕ Enjoy!'
                          : ''
                        }}</span>
                      </div>
                    </div>
                  </Transition>
                </div>

                <!-- Cashier / HUD panel -->
                <div class="cs-cashier">
                  <div class="cashier-brand">
                    <v-icon color="#4A7A3A" size="13">mdi-pine-tree</v-icon>
                    <span>Forest Café</span>
                    <v-icon color="#4A7A3A" size="13">mdi-pine-tree</v-icon>
                  </div>
                  <div class="cashier-coins">
                    <v-icon size="16" color="#E8B86D">mdi-circle-multiple</v-icon>
                    <span>{{ game.coins }}</span>
                  </div>
                  <div v-if="game.totalServed > 0" class="cashier-served">
                    <v-icon size="12" color="rgba(255,249,240,0.6)">mdi-coffee</v-icon>
                    <span>{{ game.totalServed }} served</span>
                  </div>
                  <v-btn size="x-small" rounded="xl" variant="tonal" color="primary" class="cashier-deco-btn" @click="showDecoShop = true">
                    <v-icon size="13" class="mr-1">mdi-flower</v-icon>Decorate
                  </v-btn>
                </div>

              </div>
            </div>

            <!-- ── DRINK SELECTION BAR ── -->
            <Transition name="bar">
              <div v-if="game.phase === 'ordering'" class="cs-drink-bar">
                <span class="cs-bar-hint">
                  {{ game.selectedCustomer ? `"${drinkName(game.selectedCustomer.wantedDrink)}" — choose a drink:` : 'Choose a drink:' }}
                </span>
                <div class="cs-bar-scroll">
                  <v-btn
                    v-for="d in availableDrinks"
                    :key="d.id"
                    class="cs-chip"
                    rounded="xl"
                    :variant="d.id === game.selectedCustomer?.wantedDrink ? 'flat' : 'tonal'"
                    :color="d.id === game.selectedCustomer?.wantedDrink ? 'accent' : 'primary'"
                    size="default"
                    @click="onSelectDrink(d.id)"
                  >
                    <v-icon start size="16">{{ d.icon }}</v-icon>
                    {{ d.name }}
                  </v-btn>
                </div>
              </div>
            </Transition>

          </div><!-- /cs-layout -->

          <!-- ── FEEDBACK TOAST ── -->
          <Transition name="toast">
            <div v-if="game.showFeedback" class="cs-toast">
              <p class="cs-toast-quote">"{{ game.feedbackText }}"</p>
              <span class="cs-toast-coins">
                +{{ lastEarned }}
                <v-icon size="12" color="#E8B86D">mdi-circle-multiple</v-icon>
              </span>
            </div>
          </Transition>

        </CafeScene>

        <!-- Decoration shop dialog -->
        <v-dialog v-model="showDecoShop" max-width="310">
          <v-card rounded="xl" class="deco-card">
            <v-card-title class="text-center pt-5 deco-heading">
              <v-icon color="#4A7A3A" class="mr-1" size="20">mdi-flower</v-icon>
              Decorations
            </v-card-title>
            <v-card-text class="pa-4 pt-0">
              <div v-for="dec in game.decorations" :key="dec.id" class="deco-row">
                <v-icon :color="dec.placed ? '#4A7A3A' : '#bbb'" size="26">{{ dec.icon }}</v-icon>
                <div class="deco-meta">
                  <span class="deco-name">{{ dec.name }}</span>
                  <span v-if="!dec.placed" class="deco-cost">
                    <v-icon size="11" color="#E8B86D">mdi-circle-multiple</v-icon> {{ dec.cost }}
                  </span>
                  <span v-else class="deco-placed">Placed ✓</span>
                </div>
                <v-btn v-if="!dec.placed" size="small" rounded="xl" color="primary"
                  :disabled="game.coins < dec.cost" @click="game.buyDecoration(dec.id)">Buy</v-btn>
              </div>
            </v-card-text>
            <v-card-actions class="justify-center pb-4">
              <v-btn rounded="xl" variant="text" color="primary" @click="showDecoShop = false">Close</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '~/stores/game'
import { useCustomerStore } from '~/stores/customer'
import { useDrinksStore } from '~/stores/drinks'
import type { Customer, PersonalityType, Mood } from '~/stores/customer'

const game = useGameStore()
const customers = useCustomerStore()
const drinksStore = useDrinksStore()

const lastEarned = ref(0)
const showDecoShop = ref(false)
let spawnHandle: ReturnType<typeof setTimeout> | null = null

const currentDrink = computed(() =>
  game.selectedDrinkId ? drinksStore.getDrinkById(game.selectedDrinkId) ?? null : null,
)
const availableDrinks = computed(() => drinksStore.availableDrinks)

/* ── Avatar / mood helpers ── */
function avatarIcon(type: PersonalityType) {
  return { worker: 'mdi-briefcase', student: 'mdi-school', introvert: 'mdi-book-open-variant' }[type]
}
function avatarColor(type: PersonalityType) {
  return { worker: '#5C6BC0', student: '#EC407A', introvert: '#7E57C2' }[type]
}
function moodIcon(mood: Mood) {
  return { sleepy: 'mdi-sleep', happy: 'mdi-emoticon-happy', stressed: 'mdi-emoticon-confused' }[mood]
}
function drinkName(id: string) {
  return drinksStore.getDrinkById(id)?.name ?? '???'
}

/* ── Spawn loop ── */
function scheduleSpawn() {
  const delay = 7000 + Math.random() * 9000
  spawnHandle = setTimeout(() => {
    if (game.activeCustomers.length < 3) game.addCustomer(customers.generateCustomer())
    scheduleSpawn()
  }, delay)
}

/* ── Landing → Game ── */
function startGame() {
  game.started = true
  setTimeout(() => game.addCustomer(customers.generateCustomer()), 1800)
  scheduleSpawn()
}

/* ── Game actions ── */
function onSelectCustomer(c: Customer) {
  if (game.phase !== 'idle' && game.phase !== 'feedback') return
  game.selectCustomer(c)
}
function onSelectDrink(id: string) { game.startMaking(id) }
function onDrinkComplete() { game.completeDrink() }
function onServe() {
  if (!game.selectedCustomer || !currentDrink.value) return
  const price = currentDrink.value.price + game.happinessBoost
  lastEarned.value = price
  customers.rememberDrink(game.selectedCustomer.id, currentDrink.value.id)
  game.serveDrink(price, game.selectedCustomer.feedbackDialogue)
}

/* ── Landing helpers ── */
function landFarTree(n: number) {
  const s = 42 + Math.sin(n * 3.2) * 16
  return {
    left: `${(n / 11) * 100 + Math.sin(n * 5.7) * 3}%`,
    width: `${s}px`, height: `${s * 1.5}px`,
    backgroundColor: `hsl(${115 + Math.sin(n * 4) * 12}, 42%, ${18 + Math.sin(n * 6) * 5}%)`,
  }
}
function landNearTree(n: number) {
  const s = 62 + Math.sin(n * 2.9) * 22
  return {
    left: `${(n / 8) * 100 + Math.sin(n * 3.8) * 5}%`,
    width: `${s}px`, height: `${s * 1.4}px`,
    backgroundColor: `hsl(${105 + Math.sin(n * 5.3) * 15}, 48%, ${24 + Math.sin(n * 4.2) * 6}%)`,
  }
}
function landParticle(n: number) {
  const sz = 2 + Math.sin(n * 1.3) * 1.8
  return {
    left: `${(Math.sin(n * 2.7) * 0.45 + 0.5) * 100}%`,
    bottom: `${15 + (n / 18) * 55}%`,
    width: `${sz}px`, height: `${sz}px`,
    animationDelay: `${n * 0.85}s`,
    animationDuration: `${7 + Math.sin(n * 1.7) * 4}s`,
  }
}

/* ── Lifecycle ── */
onMounted(() => { game.loadSave() })
onUnmounted(() => { if (spawnHandle) clearTimeout(spawnHandle) })
</script>

<style scoped>
/* ═══════════════════════════════════════════
   SHARED
═══════════════════════════════════════════ */
.landing-root, .game-root {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  user-select: none;
}

/* ═══════════════════════════════════════════
   LANDING PAGE
═══════════════════════════════════════════ */
.landing-root {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background-image: url("../assets/landing.png");
  background-size: cover;
}

/* Rays */
.land-rays { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
.land-ray {
  position: absolute; top: 0; height: 70%;
  background: linear-gradient(180deg, rgba(255,230,150,0.22) 0%, rgba(255,230,150,0.06) 60%, transparent 100%);
  transform: skewX(-4deg);
  animation: land-ray 7s ease-in-out infinite;
}
@keyframes land-ray { 0%,100%{opacity:.55} 50%{opacity:1} }

/* Particles */
.land-particles { position: absolute; inset: 0; z-index: 4; pointer-events: none; }
.land-particle {
  position: absolute; border-radius: 50%; background: rgba(255,220,150,0.55);
  animation: land-float linear infinite;
}
@keyframes land-float {
  0%  { transform: translateY(0) translateX(0); opacity: 0; }
  15% { opacity: .55; }
  85% { opacity: .12; }
  100%{ transform: translateY(-55vh) translateX(22px); opacity: 0; }
}

/* Leaves */
.land-leaves { position: absolute; inset: 0; z-index: 5; pointer-events: none; }
.land-leaf { position: absolute; top: -24px; animation: land-leaf linear infinite; opacity: 0; }
@keyframes land-leaf {
  0%  { transform: translateY(0) rotate(0deg); opacity: 0; }
  8%  { opacity: .6; }
  85% { opacity: .3; }
  100%{ transform: translateY(105vh) translateX(65px) rotate(380deg); opacity: 0; }
}

/* CTA panel */
.land-panel {
  position: relative; z-index: 10;
  display: flex; flex-direction: column; align-items: center; gap: 14px;
  padding: 28px 32px 32px;
  background: rgba(253, 240, 221, 0.664); backdrop-filter: blur(8px);
  border-radius: 28px; box-shadow: 0 12px 48px rgb(0, 0, 0);
  max-width: 380px; width: 90vw;
  margin-right: 500px;
  animation: panel-in 0.9s cubic-bezier(0.22,1,0.36,1) both;
}
@keyframes panel-in {
  from { opacity: 0; transform: translateY(32px) scale(0.95); }
  to   { opacity: 1; transform: none; }
}
.land-logo { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.logo-icons { display: flex; align-items: center; gap: 8px; }
.land-title { font-size: 28px; font-weight: 900; color: #4A3728; margin: 0; line-height: 1.1; letter-spacing: -0.5px; }
.land-sub { font-size: 13px; color: #8A7A68; font-style: italic; margin: 0; }

.land-stats { display: flex; gap: 10px; }
.stat-pill {
  display: flex; align-items: center; gap: 5px;
  background: rgba(232,184,109,0.18); padding: 5px 12px; border-radius: 18px;
  font-size: 13px; font-weight: 700; color: #4A3728;
}

.land-flavour { font-size: 13px; line-height: 1.6; color: #6B5B4E; text-align: center; font-style: italic; margin: 0; }
.land-btn { font-weight: 800; font-family: 'Nunito', sans-serif; text-transform: none; font-size: 16px; min-width: 218px; }
.land-tagline { font-size: 11.5px; color: #A09080; margin: 0; letter-spacing: 0.5px; }

/* ═══════════════════════════════════════════
   GAME — Counter Service Layout
═══════════════════════════════════════════ */
.game-root { position: relative; }

/* Full layout inside CafeScene */
.cs-layout {
  position: absolute; inset: 0; z-index: 10;
  display: flex; flex-direction: column;
}

/* ── Customer queue (upper area) ── */
.cs-queue-wrap {
  flex: 1; min-height: 0;
  display: flex; align-items: flex-end; justify-content: center;
  padding: 8px 12px 0;
  position: relative;
}
.cs-queue {
  display: flex; gap: 10px; justify-content: center; align-items: flex-end;
  flex-wrap: wrap; width: 100%;
}
.cs-empty {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  opacity: 0.4; font-size: 12px; color: #8A7A68; font-style: italic;
}

/* Single customer card */
.cs-customer {
  display: flex; flex-direction: column; align-items: center; gap: 5px;
  padding: 10px 10px 6px; cursor: pointer; min-width: 88px;
  transition: transform 0.3s ease;
  animation: cs-pop 0.5s ease-out both;
}
@keyframes cs-pop {
  from { opacity: 0; transform: translateY(16px) scale(0.9); }
  to   { opacity: 1; transform: none; }
}
.cs-customer:hover:not(.cs-customer--busy) { transform: translateY(-4px); }
.cs-customer--selected { transform: translateY(-8px) scale(1.05); }

.cs-avatar {
  position: relative; width: 52px; height: 52px; border-radius: 50%;
  background: rgba(255,255,255,0.9); box-shadow: 0 3px 12px rgba(0,0,0,0.1);
  display: flex; align-items: center; justify-content: center;
  transition: box-shadow 0.3s;
}
.cs-customer--selected .cs-avatar,
.cs-customer:hover .cs-avatar { box-shadow: 0 4px 18px rgba(139,111,78,0.28); }

.cs-mood {
  position: absolute; top: -3px; right: -3px; width: 20px; height: 20px;
  border-radius: 50%; background: #E8B86D;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 1px 4px rgba(0,0,0,0.14);
}
.cs-name { font-size: 11px; font-weight: 700; color: #4A3728; }

.cs-bubble {
  background: rgba(255,255,255,0.93); border-radius: 12px; padding: 6px 10px;
  max-width: 152px; box-shadow: 0 2px 8px rgba(0,0,0,0.07); position: relative;
}
.cs-bubble::before {
  content: ''; position: absolute; top: -5px; left: 50%; transform: translateX(-50%);
  border-left: 5px solid transparent; border-right: 5px solid transparent;
  border-bottom: 5px solid rgba(255,255,255,0.93);
}
.cs-bubble p { margin: 0; font-size: 10.5px; line-height: 1.44; color: #4A3728; font-style: italic; }

.cs-order-badge {
  display: inline-flex; align-items: center; gap: 4px;
  background: #E8B86D; color: white; border-radius: 10px; padding: 2px 10px;
  font-size: 10.5px; font-weight: 700;
}

/* ── Counter bar ── */
.cs-counter-bar {
  flex-shrink: 0; z-index: 12;
  /* background: linear-gradient(180deg, #C4A87A 0%, #A68858 6%, #8B6F4E 100%); */
  border-radius: 18px 18px 0 0; box-shadow: 0 -4px 20px rgba(0,0,0,0.12);
}
.cs-counter-inner {
  display: flex; align-items: stretch; min-height: 168px;
  /* border-top: 12px solid #D4B888; border-radius: 18px 18px 0 0; */
}

/* Pickup window */
.cs-window {
  flex: 1; border-right: 2px solid rgba(0,0,0,0.08);
  display: flex; align-items: center; justify-content: center;
  padding: 10px; min-height: 156px;
}
.cs-maker-wrap { width: 100%; display: flex; justify-content: center; }
.cs-window-idle { width: 100%; display: flex; justify-content: center; }
.window-frame { display: flex; flex-direction: column; align-items: center; gap: 6px; opacity: 0.75; }
.window-hint {
  font-size: 12px; color: rgba(255,249,240,0.85); font-style: italic;
  text-align: center; max-width: 180px; line-height: 1.4;
}

/* Cashier panel */
.cs-cashier {
  width: 114px; flex-shrink: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 8px; padding: 10px 8px;
}
.cashier-brand {
  display: flex; align-items: center; gap: 4px;
  font-size: 10px; font-weight: 800; color: rgba(255,249,240,0.88); letter-spacing: 0.3px;
}
.cashier-coins {
  display: flex; align-items: center; gap: 5px;
  background: rgba(255,255,255,0.16); padding: 5px 10px; border-radius: 14px;
  font-size: 16px; font-weight: 800; color: rgba(255,249,240,0.95);
}
.cashier-served {
  font-size: 10.5px; color: rgba(255,249,240,0.6);
  display: flex; align-items: center; gap: 3px;
}
.cashier-deco-btn { text-transform: none; font-size: 11px; font-weight: 700; }

/* ── Drink selection bar ── */
.cs-drink-bar {
  flex-shrink: 0; z-index: 13;
  background: rgba(255,249,240,0.97); backdrop-filter: blur(12px);
  padding: 10px 14px 16px; border-top: 1px solid rgba(0,0,0,0.05);
}
.cs-bar-hint {
  display: block; text-align: center;
  font-size: 12px; font-weight: 600; color: #8A7A68; margin-bottom: 8px;
}
.cs-bar-scroll { display: flex; gap: 7px; overflow-x: auto; justify-content: center; flex-wrap: wrap; }
.cs-chip { font-weight: 700; font-family: 'Nunito', sans-serif; text-transform: none; font-size: 12px; flex-shrink: 0; }

/* ── Feedback toast ── */
.cs-toast {
  position: absolute; top: 52px; left: 50%; transform: translateX(-50%);
  background: rgba(255,249,240,0.97); backdrop-filter: blur(10px);
  padding: 12px 22px; border-radius: 16px; box-shadow: 0 4px 24px rgba(0,0,0,0.1);
  text-align: center; max-width: 290px; z-index: 25;
}
.cs-toast-quote { margin: 0 0 4px; font-size: 13px; font-style: italic; color: #4A3728; line-height: 1.45; }
.cs-toast-coins { font-size: 13px; font-weight: 800; color: #E8B86D; }

/* ── Decoration dialog ── */
.deco-card { font-family: 'Nunito', sans-serif; }
.deco-heading { font-weight: 800; font-size: 16px; color: #4A3728; }
.deco-row { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid rgba(0,0,0,0.05); }
.deco-row:last-child { border-bottom: none; }
.deco-meta { flex: 1; display: flex; flex-direction: column; }
.deco-name { font-size: 13px; font-weight: 700; color: #4A3728; }
.deco-cost { font-size: 11px; color: #8A7A68; display: flex; align-items: center; gap: 3px; }
.deco-placed { font-size: 11px; color: #4A7A3A; font-weight: 700; }

/* ════════  TRANSITIONS  ════════ */
/* Page screen swap */
.screen-enter-active { transition: opacity 0.6s ease, transform 0.6s ease; }
.screen-leave-active { transition: opacity 0.5s ease, transform 0.5s ease; position: absolute; inset: 0; }
.screen-enter-from   { opacity: 0; transform: scale(1.03); }
.screen-leave-to     { opacity: 0; transform: scale(0.97); }

/* Customer queue list */
.cq-enter-active { transition: all 0.5s ease-out; }
.cq-leave-active { transition: all 0.4s ease-in; position: absolute; }
.cq-enter-from   { opacity: 0; transform: translateY(20px) scale(0.9); }
.cq-leave-to     { opacity: 0; transform: translateY(-14px) scale(0.88); }
.cq-move         { transition: transform 0.4s ease; }

/* Speech bubble */
.bubble-enter-active { transition: all 0.3s ease-out; }
.bubble-leave-active { transition: all 0.25s ease-in; }
.bubble-enter-from   { opacity: 0; transform: translateY(6px); }
.bubble-leave-to     { opacity: 0; transform: translateY(6px); }

/* Order badge */
.badge-enter-active { transition: all 0.3s ease-out; }
.badge-leave-active { transition: all 0.2s ease-in; }
.badge-enter-from   { opacity: 0; transform: scale(0.8); }
.badge-leave-to     { opacity: 0; }

/* DrinkMaker window */
.wmaker-enter-active { transition: all 0.4s ease-out; }
.wmaker-leave-active { transition: all 0.3s ease-in; }
.wmaker-enter-from   { opacity: 0; transform: scale(0.94) translateY(8px); }
.wmaker-leave-to     { opacity: 0; transform: scale(0.94); }

/* Drink bar */
.bar-enter-active { transition: all 0.4s ease-out; }
.bar-leave-active { transition: all 0.3s ease-in; }
.bar-enter-from   { opacity: 0; transform: translateY(28px); }
.bar-leave-to     { opacity: 0; transform: translateY(28px); }

/* Empty hint */
.hint-enter-active { transition: all 0.4s ease-out; }
.hint-leave-active { transition: all 0.3s ease-in; }
.hint-enter-from   { opacity: 0; }
.hint-leave-to     { opacity: 0; }

/* Toast */
.toast-enter-active { transition: all 0.5s ease-out; }
.toast-leave-active { transition: all 0.5s ease-in; }
.toast-enter-from   { opacity: 0; transform: translateX(-50%) translateY(-10px); }
.toast-leave-to     { opacity: 0; transform: translateX(-50%) translateY(-10px); }
</style>
