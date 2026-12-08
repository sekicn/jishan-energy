<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Compass, CarFront, UserRound } from 'lucide-vue-next'
import { useTheme } from './composables/useTheme.js'
import { useToast } from './lib/toast.js'

const route = useRoute()
const { message } = useToast()
useTheme()
const showNav = computed(() => route.path !== '/charger')
const navItems = [
  { to: '/discover', label: '探索', icon: Compass },
  { to: '/vehicle', label: '车辆', icon: CarFront },
  { to: '/profile', label: '我的', icon: UserRound }
]
</script>

<template>
  <div class="app-shell">
    <main class="app-main">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <nav v-if="showNav" class="bottom-nav" aria-label="主要导航">
      <router-link v-for="item in navItems" :key="item.to" :to="item.to" class="nav-item" :class="{ active: route.path === item.to }">
        <span class="nav-icon-wrap"><component :is="item.icon" :size="21" :stroke-width="1.7" /></span>
        <span>{{ item.label }}</span>
      </router-link>
    </nav>

    <transition name="toast">
      <div v-if="message" class="toast" role="status">{{ message }}</div>
    </transition>
  </div>
</template>
