<script setup>
import { storeToRefs } from "pinia";
import { usePreview } from "../../stores/Preview";
import { computed } from "vue";
import SvgImg from "@/components/Svg.vue";

const props = defineProps({
  location: String,
  currentUnitId: Number,
  pageType: String,
});

const store_preview = usePreview();
const { data_getNavbar } = storeToRefs(store_preview);

const nav_items = computed(() => {
  const category = data_getNavbar.value?.navigationBarProductCategories?.filter(
    (item) => item.unitId === props.currentUnitId
  );
  const childNav = data_getNavbar.value?.navigationBarUnits
    ?.filter((item) => item.unitParentId === props.currentUnitId)
    .sort((a, b) => a.sort - b.sort);

  if (props.pageType === "category") return !!category?.length ? category : [];
  else return !!childNav?.length ? childNav : [];
});
</script>

<template>
  <nav
    v-if="props.location === 'top' && !!nav_items?.length"
    class="top_category"
  >
    <p class="nav_title">CATEGORY</p>
    <ul class="nav_items">
      <li v-for="item in nav_items" :key="item" class="nav_item">
        {{ item.unitName_CN ?? item.productCategoryName_CN }}
        <div class="svg_box arrow">
          <svg
            id="svg10654"
            viewBox="0 0 6.3499999 6.3500002"
            xmlns="http://www.w3.org/2000/svg"
            xmlns:svg="http://www.w3.org/2000/svg"
            fill="currentColor"
          >
            <g id="layer1" transform="translate(0 -290.65)">
              <path
                id="path9413"
                d="m.53383012 294.09009h4.64777838l-.8707478.87075c-.250114.25011.1250569.62528.375171.37517l.7930187-.79426.529381-.53021c.1025988-.10321.1025988-.26989 0-.3731l-1.3223997-1.32395c-.050312-.0517-.1195649-.0807-.1917197-.0801-.2381777.00003-.3550648.29011-.1834513.45527l.8728149.87075h-4.66353979c-.36681596.0182-.33942735.54794.0136943.52968z"
                font-variant-ligatures="normal"
                font-variant-position="normal"
                font-variant-caps="normal"
                font-variant-numeric="normal"
                font-variant-alternates="normal"
                font-feature-settings="normal"
                text-indent="0"
                text-align="start"
                text-decoration-line="none"
                text-decoration-style="solid"
                text-decoration-color="rgb(0,0,0)"
                text-transform="none"
                text-orientation="mixed"
                white-space="normal"
                shape-padding="0"
                isolation="auto"
                mix-blend-mode="normal"
                solid-color="rgb(0,0,0)"
                solid-opacity="1"
                vector-effect="none"
              ></path>
            </g>
          </svg>
        </div>
      </li>
    </ul>
  </nav>

  <nav
    v-if="props.location === 'bottom' && !!nav_items?.length"
    class="bottom_category"
  >
    <h4 class="bottom_nav_title">單元分類</h4>
    <ul class="bottom_nav_items">
      <li v-for="item in nav_items" :key="item" class="nav_item">
        {{ item.unitName_CN ?? item.productCategoryName_CN }}
        <div class="svg_box">
          <SvgImg name="previewArrow" />
        </div>
      </li>
    </ul>
  </nav>
</template>

<style lang="scss" scoped>
@use "@/assets/style/webVariables.scss" as *;

.top_category {
  position: absolute;
  top: 0;
  right: 0;
  transform: translateY(-100%);
  width: 50%;
  padding: 1rem 0.5rem;
  background: transparent linear-gradient(90deg, #6662b2 0%, #3d3989 100%) 0% 0%
    no-repeat;
  white-space: nowrap;
  overflow: auto;

  @include rwd_desktop {
    right: 1.5rem;
    transform: translateY(-50%);
    display: flex;
    width: auto;
    padding: 2.5rem 2rem;
    background: transparent linear-gradient(180deg, #51408d 0%, #133185 100%) 0%
      0% no-repeat;
  }

  .nav_title {
    display: none;
    @include rwd_desktop {
      display: flex;
      margin-right: 2rem;
      font-family: $f_number;
      font-weight: 700;
      writing-mode: vertical-lr;
      color: rgba(255, 255, 255, 0.2);
    }
  }

  .nav_items {
    display: flex;
    // color: #fff;

    @include rwd_desktop {
      flex-direction: column;
      width: auto;
    }

    .nav_item {
      padding: 0 1.25rem;
      color: rgba(255, 255, 255, 0.85) !important;
      font-size: 0.875rem;

      @include rwd_desktop {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0;
      }

      & + .nav_item {
        @include rwd_desktop {
          margin-top: 0.75rem;
        }
      }

      .arrow {
        display: none;

        @include rwd_desktop {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 0.75rem;
          margin-left: 2rem;
        }
      }
    }
  }
}

.bottom_category {
  padding: 1rem;
  margin-bottom: 3rem;
  background-color: $gray_100;

  .bottom_nav {
    &_title {
      font-size: 1.25rem;
      font-weight: 700;
      padding: 0 0 1.5rem 0;
    }

    &_items {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 20%));
      gap: 1rem;

      .nav_item {
        position: relative;
        display: flex;
        justify-content: space-between;
        align-items: center;

        padding: 1.25rem 1rem;
        font-size: 0.75rem;
        color: $purple_700;
        background-color: #fff;

        &::before,
        &::after {
          content: "";
          position: absolute;
          top: 0;
          left: 1rem;
          transform: translateY(-50%);
          display: flex;
          width: 0.5rem;
          height: 0.5rem;
        }

        &::before {
          background-color: $purple_pink_400;
        }

        &::after {
          left: calc(1rem + 0.5rem);
          background-color: $purple_700;
        }

        .svg_box {
          display: flex;
          width: 1.25rem;
          height: 1.25rem;
        }
      }
    }
  }
}
</style>
