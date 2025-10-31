<template>
  <div class="">
    <video
      v-if="showVideoBackground"
      id="background-video"
      autoplay="true"
      loop="true"
      muted="true"
      preload="auto"
      oncanplay="this.play()"
      onloadedmetadata="this.muted = true"
    >
      <source src="/assets/video/agent-bg.mp4" type="video/mp4" />
    </video>

    <div></div>
    <slot />
  </div>
</template>

<script setup lang="ts">
const showVideoBackground = ref(false)
</script>

<style lang="scss">
#background-video {
  width: 100vw;
  height: 100vh;
  object-fit: cover;
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: -1;
}
</style>
