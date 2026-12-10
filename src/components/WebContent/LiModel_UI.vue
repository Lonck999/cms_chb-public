<script setup>
import { ref, watchEffect } from "vue";

import BulletAddDropdown from "@/components/WebContent/BulletAddDropdown.vue";
import Icons from "@/components/icons/Icons.vue";

const props = defineProps({
  afterSpace: Boolean,
  addAndDelete: Boolean,
  dropdown: Boolean,
  level: String,
  hasAfterSpace: {
    type: Boolean,
    default: true,
  },
  showDropdown: {
    type: Boolean,
    default: true,
  },
  minHeight: {
    type: String,
    default: "9rem",
  },
  dropdownSec: {
    type: String,
    default: "0.7s",
  },
  // addAndDelete: {
  //   type: Boolean,
  //   default: false,
  // },
});

defineEmits(["afterSpace", "showDropdown", "lv2Add", "lv3Add", "delete"]);

watchEffect(() => {});
</script>

<template>
  <li>
    <div :class="{ model_box: dropdown, showDropdown }">
      <div class="model" :class="{ dropdown_model: dropdown }">
        <div v-if="addAndDelete" class="sTitle modal_sTitle">
          <slot name="modelTitle"></slot>

          <div class="bullet_icon_wrapper d-flex">
            <VMenu
              :triggers="['click']"
              :popperTriggers="['click']"
              placement="bottom"
            >
              <Icons name="plus_circle" class="circle c_add" />

              <template #popper>
                <BulletAddDropdown
                  :level="level"
                  @lv2Add="(addItem) => $emit('lv2Add', addItem)"
                  @lv3Add="(addItem) => $emit('lv3Add', addItem)"
                />
              </template>
            </VMenu>

            <Icons
              name="delete_circle"
              class="circle c_delete"
              @click="$emit('delete')"
            />
          </div>
        </div>

        <div v-else class="sTitle modal_sTitle">
          <div class="title_box">
            <Icons name="spots" :class="{ dragSpot: !level }" />
            <p><slot name="modelTitle"></slot></p>
          </div>
          <Icons name="trash" class="icon_trash" @click="$emit('delete')" />
        </div>

        <!-- content -->
        <slot></slot>
      </div>
    </div>

    <p
      v-if="dropdown"
      class="dropdown"
      :class="{ showDropdown }"
      @click="$emit('showDropdown', !showDropdown)"
    >
      <Icons name="arrow_dropdown" />
    </p>

    <p
      v-if="hasAfterSpace"
      class="afterSpace"
      :class="{ check: afterSpace }"
      @click="$emit('afterSpace', !afterSpace)"
    >
      <Icons name="enter" class="enter" /> 段落

      <Icons v-show="afterSpace" name="delete" class="delete" />
    </p>
  </li>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.title_box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  > .icon_box {
    height: 0.875rem;
    cursor: all-scroll;
  }
}
.modal_sTitle {
  display: flex;
  justify-content: space-between;
  align-items: center;

  // cursor: grab;

  // &:active {
  //   cursor: grabbing;
  // }
}

.afterSpace {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: fit-content;
  padding-top: 1rem;
  margin: 0 0 -0.5rem auto;
  font-size: 0.75rem;
  cursor: pointer;

  &.check {
    justify-content: center;
    border: 1px solid currentColor;
    padding: 0.25rem 0.75rem;
    width: fit-content;
    margin: 0.5rem auto 0;
    margin: 1.25rem auto 0;
    border-radius: 1rem;

    transition: transform 0.1s ease, box-shadow 0.1s ease;

    > .enter {
      width: 0.875rem;
    }

    > .delete {
      width: 0.675rem;
    }

    &:hover {
      transform: translate(-1px, -1px);
      box-shadow: 1px 1px 1px rgba($darkLight, 0.7);
    }

    &:active {
      transform: translate(0, 0);
      box-shadow: unset;
    }
  }

  > .enter {
    width: 1.25rem;
  }
}

// dropdown model ------

.model_box {
  display: grid;
  grid-template-rows: 0fr;
  overflow: hidden;
  background-color: $grayEEE;
  // transition: grid-template-rows 0.2s ease;
  transition: grid-template-rows v-bind("dropdownSec");
  border-radius: 0.25rem 0.25rem 0 0 !important;

  &.showDropdown {
    grid-template-rows: 1fr;
    // transition: grid-template-rows v-bind("dropdownSec");
  }
}

.dropdown_model {
  min-height: v-bind("minHeight");

  padding-bottom: 0.25rem !important;
}

.dropdown {
  display: flex;
  justify-content: center;
  padding: 0.75rem 0 1rem;
  margin-top: unset !important;
  color: $darkLight-300;
  cursor: pointer;
  background-color: $grayEEE;
  border-radius: 0 0 0.25rem 0.25rem;

  transition: background-color 0.15s ease;

  &:hover {
    background-color: rgba($darkDeep, 0.05);
  }

  .icon_box {
    width: 1rem;
    transform: rotate(180deg);
    transition: transform 0.5s;
  }

  &.showDropdown {
    .icon_box {
      transform: rotate(0deg);
      // transition: transform 0.75s ease;
    }
  }
}

.icon_trash {
  position: absolute;
  inset: 1rem 0.75rem auto auto;

  display: flex;
  justify-content: center;
  align-items: center;

  width: 1.75rem;
  padding: 0.25rem;
  cursor: pointer;
  transition: transform 1s ease;

  &:hover {
    transform: scale(1.1);
  }

  &:active {
    transform: scale(1);
  }
}
</style>
