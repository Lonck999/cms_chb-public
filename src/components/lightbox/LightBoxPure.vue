<script setup>
import Svg from "@/components/Svg.vue";
import Icons from "@/components/icons/icons.vue";

const props = defineProps({
  lightShow: { type: Boolean },
  name: { type: String },
  deleteIcon: { type: Boolean },
  mainBoxWidth: { type: String },
  mainBoxHeight: { type: String },
});

defineEmits(["close"]);
</script>

<template>
  <div class="lightBox" :class="{ show: lightShow }">
    <div
      class="mainBox"
      :style="{ width: mainBoxWidth, height: mainBoxHeight }"
    >
      <!-- <div class="textBox" :class="name">
        <span class="type" :class="name">
          <Svg :name="name"></Svg>
        </span>

        <div class="sayBox">
          <p class="sayTitle"><slot name="sayTitle"></slot></p>
          <p class="ssyText"><slot name="ssyText"></slot></p>
        </div>
      </div> -->
      <h3 v-if="name" class="mainTitle">
        <slot name="title"></slot>
      </h3>

      <slot></slot>

      <div class="btnBox"><slot name="btnBox"></slot></div>

      <Icons
        v-if="deleteIcon"
        name="delete"
        class="deleteIcons"
        @click="$emit('close')"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.mainBox {
  position: relative;
  display: flex;
  flex-direction: column;
  // justify-content: space-between;
  justify-content: flex-start;
  align-items: center;
  width: 600px;
  height: 500px;
  flex-wrap: nowrap;
  // height: 90vh;
  padding: 1.5rem 1.25rem;
  border-radius: 0.5rem;
  box-shadow: var(--mainColorDeepOp0025ToWhiteOp0025);
  background: var(--bg);
  overflow-y: auto;
  overflow-x: hidden;

  @include rwd767 {
    width: calc(100% - 4rem);
    margin-right: 1rem;
    // height: auto;
  }

  @include rwd767 {
    width: calc(100% - 3rem);
  }
}

.deleteIcons {
  position: absolute;
  inset: 1rem 1rem auto auto;
  width: 1.5rem;
  aspect-ratio: 1;

  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.1);
  }

  &:active {
    transform: scale(1);
  }
}
.mainTitle {
  font-size: $f24;
  font-weight: bolder;
  margin-bottom: 1rem;
}

.btnBox {
  margin-top: auto;
}

::-webkit-scrollbar {
  width: 12px;
  height: 12px;
  width: 0.5rem;
  height: 0.5rem;
}

::-webkit-scrollbar-thumb {
  width: 0.5rem;
  border-radius: 0.5rem;
  background-color: rgba($dark, 0.15);
}

::-webkit-scrollbar-track {
  background-color: rgba($dark, 0.2);
  border-radius: 1rem;
  border-radius: 0.5rem;
}
</style>
