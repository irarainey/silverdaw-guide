<script lang="ts">
import { shallowRef } from 'vue'

// Opening another player also stops the previous video's audio.
const activePlayer = shallowRef<symbol>()
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { videos } from '../../videos'

const props = defineProps<{
  video: keyof typeof videos
  start?: number
  label?: string
}>()

const player = Symbol()
const open = computed(() => activePlayer.value === player)
const tutorial = computed(() => videos[props.video])
const title = computed(() => props.label ?? tutorial.value.title)
const time = computed(() => {
  const seconds = props.start ?? 0
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
})
</script>

<template>
  <div class="guide-video">
    <div class="video-links">
      <a
        :href="`https://www.youtube.com/watch?v=${tutorial.id}${start ? `&t=${start}s` : ''}`"
        target="_blank"
        rel="noopener"
      >{{ title }} on YouTube<span v-if="start"> (from {{ time }})</span></a>
      <ClientOnly>
        <button
          type="button"
          :aria-expanded="open"
          :aria-label="`${open ? 'Close video' : 'Show video'}: ${title}`"
          @click="activePlayer = open ? undefined : player"
        >
          <span aria-hidden="true">{{ open ? '×' : '▶' }}</span>
          {{ open ? 'Close video' : 'Show video' }}
        </button>
      </ClientOnly>
    </div>
    <iframe
      v-if="open"
      :src="`https://www.youtube-nocookie.com/embed/${tutorial.id}?start=${start ?? 0}`"
      :title="start ? `${tutorial.title} from ${time}` : tutorial.title"
      allow="encrypted-media; picture-in-picture"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
    ></iframe>
  </div>
</template>

<style scoped>
.guide-video {
  margin: 16px 0;
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.video-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  font-size: 15px;
  line-height: 1.5;
}

.video-links a {
  flex: 1 1 16rem;
}

.video-links button {
  padding: 6px 12px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 6px;
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.video-links button:hover,
.video-links button:focus-visible {
  background: var(--vp-c-brand-soft);
}

iframe {
  display: block;
  width: 100%;
  min-height: 200px;
  aspect-ratio: 16 / 9;
  margin-top: 12px;
  border: 0;
}
</style>
