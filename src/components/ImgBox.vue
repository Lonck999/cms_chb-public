<script setup>
import { string } from "yup";

const props = defineProps({
  url: {
    type: String,
    default: "",
  },
  alt: String,
  defaultURL: {
    type: String,
    default: "/welcome3.jpg",
  },
});

const imgError = (event) => (event.target.src = props.defaultURL);
</script>

<template>
  <img :src="url" :alt="alt" @error="imgError" />
</template>

<style lang="scss" scoped></style>
