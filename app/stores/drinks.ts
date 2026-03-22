import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface DrinkStep {
  instruction: string
  action: 'tap' | 'hold'
  amount: number
  icon: string
}

export interface Drink {
  id: string
  name: string
  icon: string
  flavors: string[]
  popularity: number
  price: number
  color: string
  steps: DrinkStep[]
}

const allDrinks: Drink[] = [
  {
    id: 'espresso',
    name: 'Espresso',
    icon: 'mdi-coffee',
    flavors: ['bitter', 'strong'],
    popularity: 0.2,
    price: 5,
    color: '#4A2C17',
    steps: [
      { instruction: 'Grind the beans', action: 'tap', amount: 4, icon: 'mdi-auto-fix' },
      { instruction: 'Brew espresso', action: 'hold', amount: 2000, icon: 'mdi-coffee' },
    ],
  },
  {
    id: 'latte',
    name: 'Latte',
    icon: 'mdi-coffee-outline',
    flavors: ['creamy', 'sweet'],
    popularity: 0.25,
    price: 7,
    color: '#C4A882',
    steps: [
      { instruction: 'Brew espresso', action: 'hold', amount: 1500, icon: 'mdi-coffee' },
      { instruction: 'Steam the milk', action: 'hold', amount: 1800, icon: 'mdi-water' },
      { instruction: 'Pour gently', action: 'tap', amount: 3, icon: 'mdi-creation' },
    ],
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    icon: 'mdi-cup',
    flavors: ['bitter', 'creamy'],
    popularity: 0.2,
    price: 7,
    color: '#8B6B50',
    steps: [
      { instruction: 'Brew espresso', action: 'hold', amount: 1500, icon: 'mdi-coffee' },
      { instruction: 'Foam the milk', action: 'hold', amount: 2000, icon: 'mdi-creation' },
      { instruction: 'Sprinkle cocoa', action: 'tap', amount: 3, icon: 'mdi-dots-horizontal' },
    ],
  },
  {
    id: 'matcha-latte',
    name: 'Matcha Latte',
    icon: 'mdi-leaf',
    flavors: ['herbal', 'creamy'],
    popularity: 0.2,
    price: 8,
    color: '#7BA05B',
    steps: [
      { instruction: 'Whisk matcha', action: 'tap', amount: 5, icon: 'mdi-auto-fix' },
      { instruction: 'Heat the milk', action: 'hold', amount: 1800, icon: 'mdi-fire' },
      { instruction: 'Pour together', action: 'tap', amount: 3, icon: 'mdi-water' },
    ],
  },
  {
    id: 'honey-milk',
    name: 'Honey Milk',
    icon: 'mdi-bee',
    flavors: ['sweet', 'creamy'],
    popularity: 0.15,
    price: 6,
    color: '#E8C86D',
    steps: [
      { instruction: 'Warm the milk', action: 'hold', amount: 2000, icon: 'mdi-fire' },
      { instruction: 'Drizzle honey', action: 'hold', amount: 1500, icon: 'mdi-bee' },
      { instruction: 'Stir gently', action: 'tap', amount: 4, icon: 'mdi-silverware' },
    ],
  },
]

export const useDrinksStore = defineStore('drinks', () => {
  const drinks = ref<Drink[]>(allDrinks)
  const unlockedDrinks = ref<string[]>(allDrinks.map(d => d.id))

  const availableDrinks = computed(() =>
    drinks.value.filter(d => unlockedDrinks.value.includes(d.id)),
  )

  function getDrinkById(id: string) {
    return drinks.value.find(d => d.id === id)
  }

  return { drinks, unlockedDrinks, availableDrinks, getDrinkById }
})
