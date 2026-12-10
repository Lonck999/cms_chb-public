<script setup>
import Svg from "@/components/Svg.vue";
const props = defineProps({
  lightShow: {
    type: Boolean,
  },
  name: {
    type: String,
  },
});
</script>

<template>
  <div class="lightBox" :class="{ show: lightShow }">
    <div class="box">
      <div class="textBox" :class="name">
        <span class="type" :class="name">
          <Svg :name="name"></Svg>
        </span>

        
        <div class="sayBox">
          <p class="sayTitle"><slot name="sayTitle"></slot></p>
          <p class="ssyText"><slot name="ssyText"></slot></p>
        </div>
        <slot name="btnBox"></slot>
      </div>
    </div>
  </div>
</template>
