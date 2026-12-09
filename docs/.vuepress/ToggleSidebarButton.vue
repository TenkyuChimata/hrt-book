<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import ThemeToggleButton from '@vuepress/theme-classic/components/VPToggleSidebarButton.vue'
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

const emit = defineEmits<{ toggle: [] }>()
const button = useTemplateRef<ComponentPublicInstance>('button')
const expanded = ref(false)
let observer: MutationObserver | undefined

onMounted(() => {
  // Classic rc.142 keeps the sidebar's open state on the layout.
  const layout: Element | null = button.value?.$el.closest('[vp-container]') ?? null
  if (!layout)
    return

  const syncExpanded = () => {
    expanded.value = layout.classList.contains('sidebar-open')
  }
  syncExpanded()
  observer = new MutationObserver(syncExpanded)
  observer.observe(layout, { attributeFilter: ['class'] })
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <ThemeToggleButton
    ref="button"
    :aria-expanded="expanded"
    @toggle="emit('toggle')"
    @keydown.enter.prevent="emit('toggle')"
    @keydown.space.prevent="emit('toggle')"
  />
</template>
