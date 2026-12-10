<script setup>
const props = defineProps({
  data: Object,
});
</script>

<template>
  <div class="Card">
    <div class="errorMsg">
      <img src="@/assets/images/error.png" class="mainImg" />

      <div class="errorText" v-if="props.data.errorMessage">
        <p v-if="props.data.remark">{{ props.data.remark }}:</p>

        {{ props.data.errorMessage }}

        <template v-if="props.data.remark === 'ER0001'"
          >，請聯絡技術人員</template
        >
      </div>

      <p v-else>系統連線錯誤，請聯絡技術人員</p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.errorMsg {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  padding: 5vw;
  min-height: calc(100vh - 298px);

  @include rwd1023 {
    min-height: unset;
    min-height: calc(100vh - 211px);
  }
  .mainImg {
    width: 75%;

    @include rwd1023 {
      width: 90%;
    }
  }

  .errorText {
    max-width: 1000px;
  }
}
</style>
