<script setup>
import { onMounted, ref, watch, computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  language: {
    type: Number
  },
  tabData: {
    type: Object
  },
  isProgram: {
    type: Boolean,
    default: false
  }
})

const route = useRoute()
const emit = defineEmits(['tabEvent'])
const language = computed(() => props.language)
const tab = ref({
  tabFocus: 0,
  tabSwitch: false,
  tabEvent: (id) => {
    tab.value.tabFocus = id
    tab.value.tabSwitch = false
    emit('tabEvent', id)
  },
  tabSwitchEvent: () => {
    tab.value.tabSwitch = !tab.value.tabSwitch
  }
})
const companyCommitteeData = [
  'AuditCommittee',
  'RemunerationCommittee',
  'SustainableDevelopmentCommittee'
]

watch(language, () => {
  if (route.params?.focusId) {
    tab.value.tabFocus = companyCommitteeData.findIndex((item) => item === route.params?.focusId)
  } else {
    tab.value.tabFocus = 0
  }

  tab.value.tabSwitch = false
  emit('tabEvent', 0)
})

watch(route, () => {
  if (route.params?.focusId) {
    tab.value.tabFocus = companyCommitteeData.findIndex((item) => item === route.params?.focusId)
  } else {
    tab.value.tabFocus = 0
  }

  tab.value.tabSwitch = false
  emit('tabEvent', 0)
})

onMounted(() => {
  if(localStorage.getItem("previewTab")){
    tab.value.tabFocus = JSON.parse(localStorage.getItem("previewTab"))
    emit('tabEvent', tab.value.tabFocus)
  }

  if (route.params?.focusId) {
    tab.value.tabFocus = companyCommitteeData.findIndex((item) => item === route.params?.focusId)
  }
})
</script>

<template>
  <div
    class="tabDesign"
    :class="{ program: isProgram }"
    :data-title="tabData[language === 0 ? 'cn' : 'eng'][tab.tabFocus]?.title"
    @click="tab.tabSwitchEvent"
    v-if="tabData[language === 0 ? 'cn' : 'eng']?.length > 0"
  >
    <div class="tabDesignBox" :class="{ focus: tab.tabSwitch }">
      <template v-for="(data, id) in tabData[language === 0 ? 'cn' : 'eng']" :key="id">
        <a
          href="javascript:;"
          class="tab"
          :class="{ focus: tab.tabFocus === id }"
          @click.stop="tab.tabEvent(id)"
          >{{ data?.title }}</a
        >
      </template>
    </div>
  </div>
</template>