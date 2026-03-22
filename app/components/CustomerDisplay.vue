<template>
  <div
    class="customer-card"
    :class="{
      'is-selected': isSelected,
      'is-served': customer.served,
    }"
    @click="$emit('select', customer)"
  >
    <!-- Avatar circle -->
    <div class="avatar" :class="'avatar--' + customer.type">
      <v-icon :color="avatarColor" size="30">{{ avatarIcon }}</v-icon>
      <span class="mood-pip">
        <v-icon size="13" color="white">{{ moodIcon }}</v-icon>
      </span>
    </div>

    <!-- Name -->
    <span class="cname">{{ customer.name }}</span>

    <!-- Speech bubble -->
    <div v-if="showDialogue" class="bubble">
      <p>{{ customer.dialogue }}</p>
    </div>

    <!-- Order tag (visible when selected) -->
    <div v-if="isSelected" class="order-tag">
      <v-icon size="13" color="white">mdi-coffee</v-icon>
      <span>{{ drinkName }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Customer } from '~/stores/customer'
import { useDrinksStore } from '~/stores/drinks'

const props = defineProps<{
  customer: Customer
  isSelected: boolean
  showDialogue: boolean
}>()

defineEmits<{ select: [customer: Customer] }>()

const drinks = useDrinksStore()

const avatarIcon = computed(() => {
  const map = { worker: 'mdi-briefcase', student: 'mdi-school', introvert: 'mdi-book-open-variant' }
  return map[props.customer.type]
})

const avatarColor = computed(() => {
  const map = { worker: '#5C6BC0', student: '#EC407A', introvert: '#7E57C2' }
  return map[props.customer.type]
})

const moodIcon = computed(() => {
  const map = { sleepy: 'mdi-sleep', happy: 'mdi-emoticon-happy', stressed: 'mdi-emoticon-confused' }
  return map[props.customer.mood]
})

const drinkName = computed(() => drinks.getDrinkById(props.customer.wantedDrink)?.name ?? '???')
</script>

<style scoped>
.customer-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 10px 8px;
  cursor: pointer;
  transition: transform 0.35s ease, filter 0.35s ease;
  animation: pop-in 0.55s ease-out both;
  min-width: 88px;
}

@keyframes pop-in {
  0% { opacity: 0; transform: translateY(18px) scale(0.92); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

.customer-card:hover {
  transform: translateY(-4px);
}

.is-selected {
  transform: translateY(-6px) scale(1.06);
}

/* Avatar */
.avatar {
  position: relative;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.3s ease;
}

.is-selected .avatar,
.customer-card:hover .avatar {
  box-shadow: 0 4px 18px rgba(139, 111, 78, 0.28);
}

.mood-pip {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 21px;
  height: 21px;
  border-radius: 50%;
  background: var(--cafe-gold, #E8B86D);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
}

/* Name */
.cname {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--cafe-text, #4A3728);
  letter-spacing: 0.2px;
}

/* Speech bubble */
.bubble {
  background: rgba(255, 255, 255, 0.93);
  border-radius: 12px;
  padding: 7px 11px;
  max-width: 155px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07);
  position: relative;
  animation: fade-in 0.35s ease-out;
}

.bubble::before {
  content: '';
  position: absolute;
  top: -5px;
  left: 50%;
  transform: translateX(-50%);
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-bottom: 5px solid rgba(255, 255, 255, 0.93);
}

.bubble p {
  margin: 0;
  font-size: 11px;
  line-height: 1.45;
  color: var(--cafe-text, #4A3728);
  font-style: italic;
}

/* Order tag */
.order-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--cafe-gold, #E8B86D);
  color: #fff;
  border-radius: 10px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 700;
  animation: fade-in 0.3s ease-out;
}

@keyframes fade-in {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
