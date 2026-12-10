<script setup>
import { ref, onMounted, watch } from "vue";

const props = defineProps({
  data: {
    type: Array,
  },
  language: {
    type: Number,
  },
});

const month = ref([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2]);
const monthText = ref({
  cn: [
    "3月",
    "4月",
    "5月",
    "6月",
    "7月",
    "8月",
    "9月",
    "10月",
    "11月",
    "12月",
    "1月",
    "2月",
  ],
  eng: [
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
    "January",
    "February",
  ],
});
const countTop = new Map();
const countBottom = new Map();
// const data = ref([
//   {
//     month: [4, 5, 6],
//     title: '股票停止過戶',
//     isTop: true,
//     color: 0
//   },
//   {
//     month: [7],
//     title: '股東常會',
//     isTop: true,
//     color: 1
//   },
//   {
//     month: [8, 9, 10],
//     title: '除權息基準日',
//     isTop: true,
//     color: 2
//   },
//   {
//     month: [8, 9, 10],
//     title: '除股票停止過戶',
//     isTop: true,
//     color: 0
//   },
//   {
//     month: [8, 9],
//     title: '除權息交易日',
//     isTop: true,
//     color: 1
//   },
//   {
//     month: [3, 4],
//     title: '第4季法人說明會',
//     isTop: false,
//     color: 2
//   },
//   {
//     month: [6, 7],
//     title: '第1季法人說明會',
//     isTop: false,
//     color: 0
//   },
//   {
//     month: [8, 9],
//     title: '第2季法人說明會',
//     isTop: false,
//     color: 1
//   },
//   {
//     month: [11, 12],
//     title: '第3季法人說明會',
//     isTop: false,
//     color: 2
//   },
//   {
//     month: [9, 10],
//     title: '現金股利及股票股利發放日',
//     isTop: false,
//     deepColor: 0
//   }
// ])
const formatDataTop = ref([new Array(12)]);
const formatDataBottom = ref([new Array(12)]);
const copyData = ref([]);

watch(props, () => {
  countTop.value = new Map();
  countBottom.value = new Map();
  formatDataTop.value = [new Array(12)];
  formatDataBottom.value = [new Array(12)];

  if (props.data.length > 0) {
    copyData.value = JSON.parse(JSON.stringify(props.data));
    formatEvent(copyData.value);
  }
});

const formatEvent = (data) => {
  formatDataTop.value = [new Array(12)];
  formatDataBottom.value = [new Array(12)];
  countTop.value = new Map();
  countBottom.value = new Map();

  data.forEach((item) => {
    let level = 0;
    item.index = month.value.findIndex(
      (findItem) => findItem === item.month[0]
    );
    item.month.forEach((monthItem) => {
      const target = item.isTop ? countTop.value : countBottom.value;
      if (target.has(monthItem)) {
        target.set(monthItem, target.get(monthItem) + 1);
        level = target.get(monthItem) > level ? target.get(monthItem) : level;
      } else {
        target.set(monthItem, 0);
      }
    });

    if (!formatDataTop.value[level]) formatDataTop.value[level] = new Array(12);
    if (!formatDataBottom.value[level])
      formatDataBottom.value[level] = new Array(12);

    item.month.forEach((formatItem) => {
      if (item.isTop) {
        formatDataTop.value[level][
          month.value.findIndex((findItem) => findItem === formatItem)
        ] = item;
      } else {
        formatDataBottom.value[level][
          month.value.findIndex((findItem) => findItem === formatItem)
        ] = item;
      }
    });
  });

  formatDataTop.value.reverse();
};

onMounted(async () => {
  // formatEvent(data.value)
});
</script>

<template>
  <div class="timeLineBox">
    <table class="timeTop sc">
      <tbody>
        <template v-for="(data, id) in formatDataTop" :key="id">
          <tr>
            <template v-for="(scData, scId) in data" :key="scId">
              <td
                :class="{ hasSc: scData, hasCorners: scData?.hasCorners }"
                :colspan="scData ? scData?.month.length : null"
                v-if="
                  !(
                    month[scId] !== scData?.month[0] &&
                    scData?.month.includes(month[scId])
                  )
                "
              >
                <p
                  v-if="scData"
                  :class="
                    scData?.color === 0
                      ? ''
                      : scData?.color === 1
                      ? 'deep'
                      : 'light'
                  "
                >
                  {{ scData?.title }}
                </p>
                <!-- <p v-if="scData" :class="scData?.color === 0? '' : scData?.color === 1? 'deep' : 'light'">{{ scData?.month }}</p> -->
              </td>
            </template>
          </tr>
        </template>
      </tbody>
    </table>
    <table class="timeLine">
      <thead>
        <tr>
          <template
            v-for="(month, id) in language === 0 ? monthText.cn : monthText.eng"
            :key="id"
          >
            <th>{{ month }}</th>
          </template>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
          <td><b></b></td>
        </tr>
        <b></b>
      </tbody>
    </table>
    <table class="timeTop sc reverse">
      <tbody>
        <template v-for="(data, id) in formatDataBottom" :key="id">
          <tr>
            <template v-for="(scData, scId) in data" :key="scId">
              <td
                :class="{ hasSc: scData, hasCorners: scData?.hasCorners }"
                :colspan="scData ? scData?.month.length : null"
                v-if="
                  !(
                    month[scId] !== scData?.month[0] &&
                    scData?.month.includes(month[scId])
                  )
                "
              >
                <p
                  v-if="scData"
                  :class="
                    scData?.color === 0
                      ? ''
                      : scData?.color === 1
                      ? 'deep'
                      : 'light'
                  "
                >
                  {{ scData?.title }}
                </p>
              </td>
            </template>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>

<style lang="scss" scoped>
  $C_GrayBBB: #b8b8b8;
  
@mixin cunt($col) {
  width: calc(
    ((100% - (10px * $col)) / $col) * ($col - 1) + (10px * $col) + 20px
  );
  margin: 0 0 0 calc(((100% - (10px * $col)) / $col) / 2 - 10px);
}

@mixin rwd1679 {
  @media screen and (max-width: 1679px) {
    @content;
  }
}

table {
  @for $loop from 2 to 13 {
    td[colspan="#{$loop}"] {
      p {
        @include cunt($loop);

        // &::before{
        //   display: block !important;
        // }
      }
    }
  }

  td {
    width: 103px;
    max-width: 103px;
    min-width: 103px;
  }

  th {
    width: 103px;
    max-width: 103px;
    min-width: 103px;
  }
}

.timeLineBox {
  overflow: auto;
  padding: 0 0 16px;
  min-width: 1480px;
  margin-left: -104px;

  @include rwd1679 {
    min-width: auto;
    margin-left: 0px;
  }

  .timeLine {
    width: 100%;

    th {
      text-align: left;
      padding: 0 0 16px 0;
    }

    td {
      text-align: left;
      position: relative;

      &::before {
        content: "";
        position: absolute;
        width: 100%;
        height: 1px;
        background: $C_GrayBBB;
        top: 50%;
        left: 0;
        translate: 0 -50%;
        z-index: -1;
      }

      b {
        display: block;
        width: 10px;
        height: 10px;
        background: #ff9900;
        border-radius: 50%;
      }
    }
  }

  .sc {
    width: 100%;

    &.reverse td.hasSc {
      padding: 12px 4px 0 0;

      p {
        &::before {
          border-width: 0 5px 10px 5px;
          border-color: transparent transparent #fed832 transparent;
          bottom: auto;
          top: -6px;
          left: 10px;
        }

        &.deep {
          &::before {
            border-width: 0 5px 10px 5px;
            border-color: transparent transparent #fdc571 transparent;
          }
        }

        &.light {
          &::before {
            border-width: 0 5px 10px 5px;
            border-color: transparent transparent #fceeaf transparent;
          }
        }
      }
    }

    td {
      text-align: center;

      &.hasSc {
        padding: 0 4px 12px 0;
      }

      &.hasCorners {
        p {
          &::before {
            display: block !important;
          }
        }
      }

      p {
        padding: 6px 3px;
        border-radius: 24px;
        font-size: 0.8125rem;
        font-weight: 900 !important;
        background: #fed832;
        position: relative;
        text-align: center;

        @include rwd1679 {
          font-size: 0.75rem;
          padding: 6px 3px;
        }

        &::before {
          content: "";
          width: 0;
          height: 0;
          border-style: solid;
          border-width: 10px 5px 0 5px;
          border-color: #fed832 transparent transparent transparent;
          position: absolute;
          bottom: -6px;
          left: 10px;
          display: none;
        }

        &.deep {
          background: #fdc571;

          &::before {
            border-color: #fdc571 transparent transparent transparent;
          }
        }

        &.light {
          background: #fceeaf;

          &::before {
            border-color: #fceeaf transparent transparent transparent;
          }
        }
      }
    }
  }
}
</style>
