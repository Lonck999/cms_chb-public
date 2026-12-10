<script setup>
import { watchEffect } from "vue";
import { storeToRefs } from "pinia";

import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General.js";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const props = defineProps({
  error: { type: Boolean, default: false },
});

defineEmits(["formSubmit"]);

const store_general = useGeneralStore();
const { onInvalidSubmit } = store_general;

// -------
const schema = Yup.object().shape({
  reviewResult: Yup.string().required("請選擇審核結果"),
});

// 審核 -------
const store_review = useReviewData();
const { param_postReview } = storeToRefs(store_review);

watchEffect(() => {});
</script>

<template>
  <Form
    class="reviewBox"
    id="reviewBoxSort"
    name="reviewBoxSort"
    autocomplete="off"
    v-slot="{ errors }"
    :validation-schema="schema"
    @submit="$emit('formSubmit')"
    @invalid-submit="onInvalidSubmit"
  >
    <div class="col-lg-12">
      <div class="RCBox">
        <span class="sTitle">內容審核</span>

        <div class="editRCBox" :class="{ errorType: errors.reviewResult }">
          <label class="radio">
            <Field
              v-model="param_postReview.reviewList[0].isSuccessReview"
              type="radio"
              name="reviewResult"
              value="02"
            />
            <b />
            放行
          </label>

          <label class="radio">
            <Field
              v-model="param_postReview.reviewList[0].isSuccessReview"
              type="radio"
              name="reviewResult"
              value="03"
            />
            <b />
            駁回
          </label>
        </div>
        <p class="errorMessage" v-if="errors.reviewResult">
          {{ errors.reviewResult }}
        </p>
      </div>
    </div>
    <div class="col-lg-12">
      <span class="sTitle">備註</span>
      <label for="">
        <textarea
          class="small"
          v-model="param_postReview.reviewList[0].reviewrRemark"
        >
        </textarea>
      </label>
    </div>
  </Form>

  <!-- <div class="reviewBox">
    <div class="RCBox">
      <span class="sTitle">內容審核</span>

      <div class="editRCBox" :class="{ errorType: review_empty }">
        <label class="radio">
          <input
            v-model="param_reviewSort.isSuccessReview"
            type="radio"
            name="reviewResult"
            value="02"
          />
          <b></b>
          放行
        </label>

        <label class="radio">
          <input
            v-model="param_reviewSort.isSuccessReview"
            type="radio"
            name="reviewResult"
            value="03"
          />

          <b></b>
          駁回
        </label>
      </div>
      <p class="errorMessage" v-if="review_empty">請選擇審核結果</p>
    </div>

    <div class="col-lg-12">
      <span class="sTitle">備註</span>
      <textarea class="small" v-model="param_reviewSort.reviewrRemark" />
    </div>
  </div> -->
</template>

<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;
.reviewBox {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  padding: 1rem;

  border-radius: 1rem;
  border: 0.25rem dashed var(--warnLight-600);
  box-shadow: var(--mainColorDeepOp0025ToWhiteOp0025);

  background-color: #fff;

  label {
    pointer-events: all !important;
  }

  .sTitle {
    margin-bottom: 0.75rem;
  }

  textarea {
    width: 100%;
    height: 225px;
    padding: 16px;

    background-color: #fff !important;
    border: 1px solid var(--mainColorGrayDDDToDeepLight);
    border-radius: 8px;
    box-shadow: var(--mainColorDeepOp0025ToWhiteOp0025);

    font-weight: bolder;
    color: var(--mainColor);
    resize: vertical;

    &::placeholder {
      font-weight: normal;
    }

    &.h-150 {
      height: 150px;
    }
    &.small {
      height: 100px;
    }

    &.fix {
      resize: none;
    }
  }
}

.sTitle {
  width: 100%;
  display: block;
  color: var(--mainColorLight);
  font-weight: bold;

  b {
    font-size: $f13;
    padding: 6px 0;
    display: block;
    color: $yellow;
    font-weight: normal;
  }
}
</style>
