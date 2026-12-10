<script setup>
import { dateChange } from "@/assets/Javascript/index.js";

defineProps({
  frontHasData: { type: Boolean, default: false },
  isReview: Boolean,
  reviewInfo: Object,
});

const class_status = (status) => {
  switch (status) {
    case "Reviewing":
      return "gray";
    case "ReviewSuccess":
    case "UpdateAndReviewSuccess":
      return "green";
    case "ReviewFailed":
      return "red";

    default:
      return "gray";
  }
};

const class_behavior = (behavior) => {
  switch (behavior) {
    case "Add":
      return "add";
    case "Edit":
      return "edit";
    case "Del":
      return "del";
    default:
      break;
  }
};

const text_behavior = (behavior) => {
  switch (behavior) {
    case "Add":
      return "新增";
    case "Edit":
      return "修改";
    case "Del":
      return "刪除";
    default:
      break;
  }
};
</script>

<template>
  <div class="statusDisplay">
    <!-- <pre>{{ reviewInfo }}</pre> -->
    <p>前台顯示： {{ frontHasData ? "是" : "否" }}</p>
    <p :class="class_status(reviewInfo?.reviewStatus)">
      版本狀態 :

      <template v-if="reviewInfo?.reviewStatus === 'Reviewing'">
        <span class="wait">
          <template v-if="isReview">待審核</template>
          <template v-else>審核中</template>
        </span>

        <span :class="class_behavior(reviewInfo?.behaviorType)">
          {{ text_behavior(reviewInfo?.behaviorType) }}
        </span>
        {{ dateChange(new Date(reviewInfo?.submitReviewDate)) }}
        由
        <b>{{ reviewInfo?.submitReviewMemberName }}</b>
        送審
      </template>

      <template v-if="reviewInfo?.reviewStatus === 'ReviewSuccess'">
        <span>{{ text_behavior(reviewInfo?.behaviorType) }}放行</span>
        目前最新版本 / 最後一次由
        <b>{{ reviewInfo?.submitReviewMemberName }}</b>
        {{ dateChange(new Date(reviewInfo?.submitReviewDate)) }}
        調整
      </template>

      <template v-if="reviewInfo?.reviewStatus === 'ReviewFailed'">
        <span>{{ text_behavior(reviewInfo?.behaviorType) }}駁回</span>
      </template>
    </p>

    <p v-if="reviewInfo?.reviewStatus !== 'Reviewing'">
      備註 :
      {{ reviewInfo?.reviewrRemark ? reviewInfo?.reviewrRemark : "-" }}
    </p>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;
.statusDisplay {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding: 16px;
  border-radius: 8px;
  color: var(--mainColorLightToLight);
  background: var(--mainColorDeepOp0025ToWhiteOp0025);

  p {
    display: flex;
    // justify-content: center;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
    width: 100%;

    font-size: $f14;
    &.green {
      span {
        background: var(--successLight-300);
        color: var(--success);
      }
    }

    &.red {
      span {
        background: var(--errorLight-300);
        color: var(--error);
      }
    }

    span {
      padding: 4px 12px;
      border-radius: 16px;
      // white-space: nowrap;
      display: inline-block;
      &.add {
        background: var(--successLight-300);
        color: var(--success);
      }
      &.edit {
        background: var(--mainFunction);
        color: var(--mainFunctionText);
      }
      &.del {
        background: var(--errorLight-300);
        color: var(--error);
      }

      &.wait {
        background: var(--sideFunction);
        color: var(--sideFunctionText);
      }
    }
  }
}
</style>
