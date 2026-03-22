import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Customer } from './customer'

export interface Decoration {
  id: string
  name: string
  icon: string
  cost: number
  placed: boolean
}

export type GamePhase = 'idle' | 'ordering' | 'making' | 'serving' | 'feedback'

const STORAGE_KEY = 'forest-filter-save'

export const useGameStore = defineStore('game', () => {
  const coins = ref(20)
  const started = ref(false)
  const phase = ref<GamePhase>('idle')
  const activeCustomers = ref<Customer[]>([])
  const selectedCustomer = ref<Customer | null>(null)
  const selectedDrinkId = ref<string | null>(null)
  const feedbackText = ref('')
  const showFeedback = ref(false)
  const totalServed = ref(0)

  const decorations = ref<Decoration[]>([
    { id: 'plant', name: 'Small Plant', icon: 'mdi-flower', cost: 15, placed: false },
    { id: 'table', name: 'Wooden Table', icon: 'mdi-table', cost: 25, placed: false },
    { id: 'lamp', name: 'Warm Lamp', icon: 'mdi-lamp', cost: 20, placed: false },
  ])

  const placedDecorations = computed(() => decorations.value.filter(d => d.placed))
  const happinessBoost = computed(() => placedDecorations.value.length)

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const data = JSON.parse(raw)
        if (typeof data.coins === 'number') coins.value = data.coins
        if (typeof data.totalServed === 'number') totalServed.value = data.totalServed
        if (Array.isArray(data.decorations)) {
          decorations.value = decorations.value.map(d => ({
            ...d,
            placed: data.decorations.includes(d.id),
          }))
        }
      }
    } catch {
      // ignore corrupted saves
    }
  }

  function save() {
    const data = {
      coins: coins.value,
      totalServed: totalServed.value,
      decorations: decorations.value.filter(d => d.placed).map(d => d.id),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  function addCustomer(customer: Customer) {
    if (activeCustomers.value.length < 3) {
      activeCustomers.value.push(customer)
    }
  }

  function selectCustomer(customer: Customer) {
    selectedCustomer.value = customer
    phase.value = 'ordering'
  }

  function startMaking(drinkId: string) {
    selectedDrinkId.value = drinkId
    phase.value = 'making'
  }

  function completeDrink() {
    phase.value = 'serving'
  }

  function serveDrink(drinkPrice: number, feedback: string) {
    if (!selectedCustomer.value) return

    const bonus = happinessBoost.value
    coins.value += drinkPrice + bonus
    totalServed.value++
    feedbackText.value = feedback
    showFeedback.value = true
    phase.value = 'feedback'

    const idx = activeCustomers.value.findIndex(c => c.id === selectedCustomer.value!.id)
    if (idx !== -1) {
      activeCustomers.value.splice(idx, 1)
    }

    setTimeout(() => {
      showFeedback.value = false
      feedbackText.value = ''
      selectedCustomer.value = null
      selectedDrinkId.value = null
      phase.value = 'idle'
    }, 3000)

    save()
  }

  function buyDecoration(id: string) {
    const dec = decorations.value.find(d => d.id === id)
    if (dec && !dec.placed && coins.value >= dec.cost) {
      coins.value -= dec.cost
      dec.placed = true
      save()
    }
  }

  return {
    coins,
    started,
    phase,
    activeCustomers,
    selectedCustomer,
    selectedDrinkId,
    feedbackText,
    showFeedback,
    totalServed,
    decorations,
    placedDecorations,
    happinessBoost,
    loadSave,
    save,
    addCustomer,
    selectCustomer,
    startMaking,
    completeDrink,
    serveDrink,
    buyDecoration,
  }
})
