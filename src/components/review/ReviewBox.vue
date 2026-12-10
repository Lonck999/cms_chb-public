<script setup>
import { watchEffect } from "vue";
import { storeToRefs } from "pinia";
import { useReviewData } from "@/stores/Review";
import { Field } from "vee-validate";

const props = defineProps({
  errors: Object,
  behaviorType: String,
  currentBackStageId: Number,
});

// 審核 -------
const store_review = useReviewData();
const { param_postReview } = storeToRefs(store_review);

watchEffect(() => {
  if (param_postReview.value.reviewList[0].isSuccessReview) {
    param_postReview.value.reviewList[0].reviewBackStageId =
      props.currentBackStageId;
  }
});
</script>

<template>
  <div class="reviewBox">
    <div class="col-lg-12">
      <div class="RCBox">
        <span class="sTitle">內容審核</span>
        <div class="editRCBox" :class="{ errorType: errors.reviewResult }">
          <label class="radio">
            <Field
              type="radio"
              name="reviewResult"
              v-model="param_postReview.reviewList[0].isSuccessReview"
              value="02"
            />
            <b></b>
            {{ behaviorType === "Del" ? "刪除" : "放行" }}
          </label>

          <label class="radio">
            <Field
              type="radio"
              name="reviewResult"
              v-model="param_postReview.reviewList[0].isSuccessReview"
              value="03"
            />
            <b></b>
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
  </div>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
