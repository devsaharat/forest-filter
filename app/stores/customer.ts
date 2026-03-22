import { defineStore } from "pinia";
import { ref } from 'vue'

export type PersonalityType = 'worker' | 'student' | 'introvert'
export type Mood = 'sleepy' | 'happy' | 'stressed'

export interface Customer {
  id: number
  name: string
  type: PersonalityType
  mood: Mood
  lastDrink: string | null
  wantedDrink: string
  dialogue: string
  feedbackDialogue: string
  served: boolean
}

const names = [
  'Oak', 'Willow', 'Fern', 'Moss', 'Cedar',
  'Sage', 'Hazel', 'Elm', 'Birch', 'Reed',
  'Ash', 'Ivy', 'Luna', 'Sky', 'Rain',
  'Clover', 'Maple', 'Laurel', 'Rowan', 'Briar',
]

const arrivalDialogues: Record<PersonalityType, string[]> = {
  worker: [
    'I need something strong to keep going.',
    'A quick break before heading back.',
    'The forest path here always calms me.',
    'Something warm for these tired hands.',
    'Just a moment of peace, please.',
    'The trees whisper that I should rest awhile.',
  ],
  student: [
    'Something sweet would be lovely!',
    'The forest air makes studying easier!',
    'I need a cozy drink to read with.',
    'This café is my secret study spot!',
    'A sweet treat for a long day ahead.',
    'The sunlight here is so perfect for reading.',
  ],
  introvert: [
    '...the usual, please.',
    "It's nice and quiet here.",
    '...something gentle today.',
    'Just a warm drink, thank you.',
    '...I like the sound of leaves.',
    '...this spot is peaceful.',
  ],
}

const feedbackDialogues: Record<string, string[]> = {
  general: [
    'This feels like a quiet morning in the forest.',
    'Warm and gentle, just what I needed.',
    'Like a hug in a cup.',
    'The forest air makes everything taste better.',
    'Simply perfect.',
    'I could stay in this forest forever.',
    'A little magic in every sip.',
    'This warmth fills my whole heart.',
    'Like sunlight filtering through leaves.',
    'Every sip feels like a small adventure.',
  ],
  worker: [
    'This hits just right. Thank you.',
    'Perfect fuel for the rest of my day.',
    'I feel recharged already.',
    'Back to work with a warm heart.',
  ],
  student: [
    "So yummy! I'll be back for sure.",
    'Sweet and lovely, like this forest!',
    'Best study fuel ever!',
    'I could write a whole essay about this.',
  ],
  introvert: [
    '...this is really nice.',
    'Lovely.',
    'I feel at peace.',
    '...perfect.',
    '...thank you.',
  ],
}

const drinkPreferences: Record<PersonalityType, Record<Mood, string[]>> = {
  worker: {
    sleepy: ['espresso', 'cappuccino'],
    happy: ['cappuccino', 'latte'],
    stressed: ['espresso', 'espresso', 'cappuccino'],
  },
  student: {
    sleepy: ['latte', 'honey-milk'],
    happy: ['matcha-latte', 'latte', 'honey-milk'],
    stressed: ['honey-milk', 'latte'],
  },
  introvert: {
    sleepy: ['honey-milk', 'latte'],
    happy: ['matcha-latte', 'latte'],
    stressed: ['honey-milk', 'matcha-latte'],
  },
}

let nextCustomerId = 1

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!
}

export const useCustomerStore = defineStore('customer', () => {
  const customerMemory = ref<Record<number, string>>({})

  function generateCustomer(): Customer {
    const id = nextCustomerId++
    const type = randomFrom<PersonalityType>(['worker', 'student', 'introvert'])
    const mood = randomFrom<Mood>(['sleepy', 'happy', 'stressed'])
    const name = randomFrom(names)

    const preferred = drinkPreferences[type][mood]
    let wantedDrink: string

    const lastDrink = customerMemory.value[id] || null
    if (type === 'introvert' && lastDrink && Math.random() < 0.3) {
      wantedDrink = lastDrink
    } else {
      wantedDrink = randomFrom(preferred)
    }

    const dialogue = randomFrom(arrivalDialogues[type])
    const typeFeedback = feedbackDialogues[type] ?? feedbackDialogues.general
    const feedback = Math.random() < 0.5
      ? randomFrom(typeFeedback)
      : randomFrom(feedbackDialogues.general)

    return {
      id,
      name,
      type,
      mood,
      lastDrink,
      wantedDrink,
      dialogue,
      feedbackDialogue: feedback,
      served: false,
    }
  }

  function rememberDrink(customerId: number, drinkId: string) {
    customerMemory.value[customerId] = drinkId
  }

  return { customerMemory, generateCustomer, rememberDrink }
})
