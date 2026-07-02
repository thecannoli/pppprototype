import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const TYPE_CONFIG = {
  'Workshop':     { cls: 'type-workshop',   color: '#7B5EA7', dot: '●' },
  'Case Study':   { cls: 'type-case-study', color: '#10A995', dot: '●' },
  'Q&A Circle':   { cls: 'type-qa',         color: '#EF7B52', dot: '●' },
  'Masterclass':  { cls: 'type-masterclass',color: '#D4689A', dot: '●' },
  'Hot Seat':     { cls: 'type-hot-seat',   color: '#DFA938', dot: '●' },
  'Peer Coaching':{ cls: 'type-peer',       color: '#5CA880', dot: '●' },
}

export const FOCUS_LIST = ['Marketing','Sales','Leadership','Finance','Operations','Strategy','HR & Talent','Innovation','Executive Presence']
export const TYPE_LIST   = Object.keys(TYPE_CONFIG)

const INITIAL_CIRCLES = [
  {
    id: 1, title: 'Marketing Strategy Mastery',
    coach: 'Sarah Chen', coachId: 2,
    spotsLeft: 3, spotsLimit: 9,
    type: 'Workshop', focus: 'Marketing',
    dateStarting: '2026-07-10', timeStarting: '10:00', timeEnding: '11:30',
    description: 'Master modern digital marketing frameworks used by Fortune 500 companies. Analyze real campaigns, build strategic roadmaps, and develop skills that translate directly to business impact.',
    enrolled: true, status: 'open'
  },
  {
    id: 2, title: 'Closing Deals: The Psychology of Sales',
    coach: 'Marcus Rodriguez', coachId: 3,
    spotsLeft: 1, spotsLimit: 9,
    type: 'Case Study', focus: 'Sales',
    dateStarting: '2026-07-12', timeStarting: '14:00', timeEnding: '15:30',
    description: 'Explore the psychological principles behind high-performing sales professionals. Dissect real deal structures, objection handling, and relationship-building tactics.',
    enrolled: true, status: 'open'
  },
  {
    id: 3, title: 'Executive Presence & Influence',
    coach: 'Dr. Priya Nair', coachId: 4,
    spotsLeft: 5, spotsLimit: 9,
    type: 'Q&A Circle', focus: 'Leadership',
    dateStarting: '2026-07-15', timeStarting: '09:00', timeEnding: '10:00',
    description: 'Open Q&A session on building authentic executive presence, influencing without authority, and commanding attention in high-stakes settings.',
    enrolled: false, status: 'open'
  },
  {
    id: 4, title: 'Financial Modeling for Leaders',
    coach: 'James Park', coachId: 5,
    spotsLeft: 0, spotsLimit: 9,
    type: 'Masterclass', focus: 'Finance',
    dateStarting: '2026-07-18', timeStarting: '11:00', timeEnding: '13:00',
    description: 'Build financial fluency to make confident decisions and present compelling business cases. No accounting background required.',
    enrolled: false, status: 'full'
  },
  {
    id: 5, title: 'Operational Excellence Playbook',
    coach: 'Sarah Chen', coachId: 2,
    spotsLeft: 7, spotsLimit: 9,
    type: 'Workshop', focus: 'Operations',
    dateStarting: '2026-07-22', timeStarting: '13:00', timeEnding: '14:30',
    description: 'Hands-on frameworks for eliminating bottlenecks, optimizing team workflows, and creating scalable operational systems.',
    enrolled: false, status: 'open'
  },
  {
    id: 6, title: 'Hot Seat: Your Biggest Challenge',
    coach: 'Marcus Rodriguez', coachId: 3,
    spotsLeft: 4, spotsLimit: 9,
    type: 'Hot Seat', focus: 'Strategy',
    dateStarting: '2026-07-24', timeStarting: '15:00', timeEnding: '16:30',
    description: 'Bring your most pressing professional challenge. The group rallies around you with structured feedback, diverse perspectives, and actionable solutions.',
    enrolled: false, status: 'open'
  },
  {
    id: 7, title: 'Building High-Performance Teams',
    coach: 'Dr. Priya Nair', coachId: 4,
    spotsLeft: 2, spotsLimit: 9,
    type: 'Workshop', focus: 'HR & Talent',
    dateStarting: '2026-07-28', timeStarting: '10:00', timeEnding: '11:30',
    description: 'Evidence-based approaches to recruiting, developing, and retaining exceptional talent in competitive environments.',
    enrolled: false, status: 'open'
  },
  {
    id: 8, title: 'Innovation Lab: Idea to MVP',
    coach: 'James Park', coachId: 5,
    spotsLeft: 6, spotsLimit: 9,
    type: 'Peer Coaching', focus: 'Innovation',
    dateStarting: '2026-07-31', timeStarting: '14:00', timeEnding: '15:30',
    description: 'Peer-driven innovation sessions where members pitch and workshop early-stage ideas through rapid prototyping and collaborative critique.',
    enrolled: false, status: 'open'
  },
  {
    id: 9, title: 'Negotiation Masterclass',
    coach: 'Sarah Chen', coachId: 2,
    spotsLeft: 3, spotsLimit: 9,
    type: 'Masterclass', focus: 'Sales',
    dateStarting: '2026-08-05', timeStarting: '09:00', timeEnding: '10:30',
    description: 'Master principled negotiation techniques for M&A, salary discussions, vendor contracts, and executive-level conversations.',
    enrolled: false, status: 'open'
  },
  {
    id: 10, title: 'Data-Driven Decision Making',
    coach: 'Marcus Rodriguez', coachId: 3,
    spotsLeft: 8, spotsLimit: 9,
    type: 'Case Study', focus: 'Strategy',
    dateStarting: '2026-08-08', timeStarting: '11:00', timeEnding: '12:30',
    description: 'Analyze real scenarios where data-driven decisions made or broke companies. Build analytical intuition and presentation skills.',
    enrolled: false, status: 'open'
  },
  {
    id: 11, title: 'Personal Brand for Executives',
    coach: 'Dr. Priya Nair', coachId: 4,
    spotsLeft: 5, spotsLimit: 9,
    type: 'Q&A Circle', focus: 'Marketing',
    dateStarting: '2026-08-12', timeStarting: '13:00', timeEnding: '14:00',
    description: 'Open circle on LinkedIn presence, speaking engagements, thought leadership, and digital reputation management.',
    enrolled: false, status: 'open'
  },
  {
    id: 12, title: 'Strategic Communication for Leaders',
    coach: 'James Park', coachId: 5,
    spotsLeft: 9, spotsLimit: 9,
    type: 'Workshop', focus: 'Leadership',
    dateStarting: '2026-08-15', timeStarting: '10:00', timeEnding: '11:30',
    description: 'Craft compelling narratives, deliver high-stakes presentations, and master executive-level written and verbal communication.',
    enrolled: false, status: 'open'
  },
]

export const useCirclesStore = defineStore('circles', () => {
  const circles = ref(JSON.parse(localStorage.getItem('hhl_circles') || 'null') || INITIAL_CIRCLES)

  function save() { localStorage.setItem('hhl_circles', JSON.stringify(circles.value)) }

  const enrolled = computed(() => circles.value.filter(c => c.enrolled))

  function joinCircle(id) {
    const c = circles.value.find(c => c.id === id)
    if (c && c.spotsLeft > 0 && !c.enrolled) {
      c.enrolled = true
      c.spotsLeft--
      if (c.spotsLeft === 0) c.status = 'full'
      save()
    }
  }

  function leaveCircle(id) {
    const c = circles.value.find(c => c.id === id)
    if (c && c.enrolled) {
      c.enrolled = false
      c.spotsLeft++
      c.status = 'open'
      save()
    }
  }

  function addCircle(data) {
    const newCircle = {
      ...data,
      id: Date.now(),
      spotsLeft: data.spotsLimit,
      enrolled: false,
      status: 'open'
    }
    circles.value.unshift(newCircle)
    save()
    return newCircle
  }

  function updateCircle(id, data) {
    const idx = circles.value.findIndex(c => c.id === id)
    if (idx !== -1) {
      circles.value[idx] = { ...circles.value[idx], ...data }
      save()
    }
  }

  function deleteCircle(id) {
    circles.value = circles.value.filter(c => c.id !== id)
    save()
  }

  function getById(id) {
    return circles.value.find(c => c.id === Number(id))
  }

  return { circles, enrolled, joinCircle, leaveCircle, addCircle, updateCircle, deleteCircle, getById }
})
