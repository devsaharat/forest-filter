<template>
  <div class="ui-overlay">
    <!-- ── Top bar ── -->
    <div class="top-bar">
      <div class="brand">
        <v-icon color="#4A7A3A" size="18">mdi-pine-tree</v-icon>
        <span class="brand-text">Forest Café</span>
        <v-icon color="#4A7A3A" size="18">mdi-pine-tree</v-icon>
      </div>

      <div class="top-right">
        <v-btn
          icon
          size="x-small"
          variant="text"
          @click="showDecoShop = true"
        >
          <v-icon size="20" color="#8B6F4E">mdi-flower</v-icon>
        </v-btn>

        <div class="coins">
          <v-icon size="18" color="#E8B86D">mdi-circle-multiple</v-icon>
          <span>{{ game.coins }}</span>
        </div>
      </div>
    </div>

    <!-- ── Served counter ── -->
    <div class="served-badge" v-if="game.totalServed > 0">
      <v-icon size="13" color="#8B6F4E">mdi-coffee</v-icon>
      {{ game.totalServed }} served
    </div>

    <!-- ── Feedback toast ── -->
    <Transition name="toast">
      <div v-if="game.showFeedback" class="feedback-toast">
        <p class="fb-quote">"{{ game.feedbackText }}"</p>
        <span class="fb-coins">
          +{{ earnedCoins }}
          <v-icon size="13" color="#E8B86D">mdi-circle-multiple</v-icon>
        </span>
      </div>
    </Transition>

    <!-- ── Decoration shop ── -->
    <v-dialog v-model="showDecoShop" max-width="310">
      <v-card rounded="xl" class="deco-card">
        <v-card-title class="deco-heading text-center">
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
            <v-btn
              v-if="!dec.placed"
              size="small"
              rounded="xl"
              color="primary"
              :disabled="game.coins < dec.cost"
              @click="game.buyDecoration(dec.id)"
            >
              Buy
            </v-btn>
          </div>
        </v-card-text>

        <v-card-actions class="justify-center pb-4">
          <v-btn rounded="xl" variant="text" color="primary" @click="showDecoShop = false">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ── Drink selection bar ── -->
    <Transition name="bar">
      <div v-if="showDrinkBar" class="drink-bar">
        <span class="bar-hint">
          {{ wantedDrinkId ? `They'd like a ${wantedDrinkName}` : 'Choose a drink:' }}
        </span>
        <div class="bar-scroll">
          <v-btn
            v-for="d in availableDrinks"
            :key="d.id"
            class="drink-chip"
            rounded="xl"
            :variant="d.id === wantedDrinkId ? 'flat' : 'tonal'"
            :color="d.id === wantedDrinkId ? 'accent' : 'primary'"
            size="default"
            @click="$emit('select-drink', d.id)"
          >
            <v-icon start size="18">{{ d.icon }}</v-icon>
            {{ d.name }}
          </v-btn>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '~/stores/game'
import { useDrinksStore } from '~/stores/drinks'

const props = defineProps<{
  showDrinkBar: boolean
  wantedDrinkId: string | null
  earnedCoins: number
}>()

defineEmits<{ 'select-drink': [id: string] }>()

const game = useGameStore()
const drinksStore = useDrinksStore()
const showDecoShop = ref(false)

const availableDrinks = computed(() => drinksStore.availableDrinks)
const wantedDrinkName = computed(() =>
  props.wantedDrinkId ? (drinksStore.getDrinkById(props.wantedDrinkId)?.name ?? '') : '',
)
</script>

<style scoped>
.ui-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 20;
  display: flex;
  flex-direction: column;
}

.ui-overlay > * { pointer-events: auto; }

/* ── Top bar ── */
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 5px;
}

.brand-text {
  font-size: 15px;
  font-weight: 800;
  color: var(--cafe-text, #4A3728);
  text-shadow: 0 1px 3px rgba(255, 255, 255, 0.5);
}

.top-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

.coins {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(255, 255, 255, 0.82);
  padding: 5px 12px;
  border-radius: 18px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07);
  font-size: 15px;
  font-weight: 800;
  color: var(--cafe-text, #4A3728);
}

/* Served badge */
.served-badge {
  position: absolute;
  top: 46px;
  left: 14px;
  font-size: 11px;
  font-weight: 600;
  color: var(--cafe-text-light, #8A7A68);
  display: flex;
  align-items: center;
  gap: 4px;
  opacity: 0.7;
  pointer-events: none;
}

/* ── Feedback toast ── */
.feedback-toast {
  position: absolute;
  top: 52px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 249, 240, 0.96);
  backdrop-filter: blur(8px);
  padding: 12px 22px;
  border-radius: 16px;
  box-shadow: 0 4px 22px rgba(0, 0, 0, 0.1);
  text-align: center;
  max-width: 290px;
  z-index: 30;
}

.fb-quote {
  margin: 0 0 3px;
  font-size: 13.5px;
  font-style: italic;
  color: var(--cafe-text, #4A3728);
  line-height: 1.45;
}

.fb-coins {
  font-size: 13px;
  font-weight: 800;
  color: var(--cafe-gold, #E8B86D);
}

.toast-enter-active { transition: all 0.5s ease-out; }
.toast-leave-active { transition: all 0.5s ease-in; }
.toast-enter-from   { opacity: 0; transform: translateX(-50%) translateY(-8px); }
.toast-leave-to     { opacity: 0; transform: translateX(-50%) translateY(-8px); }

/* ── Decoration shop ── */
.deco-card {
  font-family: 'Nunito', sans-serif;
}

.deco-heading {
  font-weight: 800;
  font-size: 16px;
  color: var(--cafe-text, #4A3728);
}

.deco-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.deco-row:last-child { border-bottom: none; }

.deco-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.deco-name {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--cafe-text, #4A3728);
}

.deco-cost {
  font-size: 11.5px;
  color: var(--cafe-text-light, #8A7A68);
  display: flex;
  align-items: center;
  gap: 3px;
}

.deco-placed {
  font-size: 11.5px;
  color: var(--cafe-green, #4A7A3A);
  font-weight: 700;
}

/* ── Drink bar ── */
.drink-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(255, 249, 240, 0.94);
  backdrop-filter: blur(12px);
  padding: 10px 14px 14px;
  border-radius: 22px 22px 0 0;
  box-shadow: 0 -4px 22px rgba(0, 0, 0, 0.08);
}

.bar-hint {
  display: block;
  text-align: center;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--cafe-text-light, #8A7A68);
  margin-bottom: 8px;
}

.bar-scroll {
  display: flex;
  gap: 7px;
  overflow-x: auto;
  justify-content: center;
  flex-wrap: wrap;
  padding-bottom: 2px;
}

.drink-chip {
  font-weight: 700;
  font-family: 'Nunito', sans-serif;
  text-transform: none;
  font-size: 12px;
  flex-shrink: 0;
}

.bar-enter-active { transition: all 0.4s ease-out; }
.bar-leave-active { transition: all 0.3s ease-in; }
.bar-enter-from   { opacity: 0; transform: translateY(30px); }
.bar-leave-to     { opacity: 0; transform: translateY(30px); }
</style>
