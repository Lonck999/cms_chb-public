<script setup>
import { ref, computed, watchEffect, onMounted } from "vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
import { useGeneralStore } from "@/stores/General";
import { storeToRefs } from "pinia";
const mood = computed(() => JSON.parse(localStorage.getItem("dark")));
onMounted(() => {
  if (mood.value == true) {
    document.querySelector(".canvas").classList.add("dark");
  } else {
    document.querySelector(".canvas").classList.remove("dark");
  }
});

// for rerender -------
const { forceUpdate } = storeToRefs(useGeneralStore());
const route = useRoute();
</script>

<template>
  <div class="canvas">
    <!-- <RouterView :key="route.fullPath + forceUpdate" /> -->
    <RouterView :key="forceUpdate" />
    <!-- <RouterView /> -->
  </div>
</template>
