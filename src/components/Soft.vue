<script setup>
const props = defineProps({
  showSoft: {
    type: Boolean,
  },  
});
</script>
<template>
  <div class="softBox" :class="{ 'show': showSoft }">
    <slot></slot>
  </div>
</template>
