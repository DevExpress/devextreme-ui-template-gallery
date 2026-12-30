<template>
  <div
    class="dx-swatch-additional side-navigation-menu"
    @click="forwardClick"
  >
    <slot />
    <div class="menu-container theme-dependent">
      <dx-tree-view
        ref="treeViewRef"
        :items="items"
        key-expr="path"
        selection-mode="single"
        :focus-state-enabled="false"
        expand-event="click"
        @item-click="handleItemClick"
        width="100%"
      />
    </div>
    <app-footer />
  </div>
</template>

<script setup lang="ts">
import DxTreeView, { type DxTreeViewTypes } from 'devextreme-vue/tree-view';
import { sizes } from '@/utils/media-query';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { navigation } from '@/app-navigation';
import type { SideNavigationItem } from '@/types';
import AppFooter from '@/components/library/app-footer.vue';

const route = useRoute();
const router = useRouter();

const isLargeScreen = sizes()['screen-large'];
const items: SideNavigationItem[] = navigation.map((item) => {
  if (item.path && !item.path.startsWith('/')) {
    item.path = `/${item.path}`;
  }
  return { ...item, expanded: isLargeScreen };
});

const treeViewRef = ref<InstanceType<typeof DxTreeView> | null>(null);

const props = defineProps<{
  compactMode: boolean,
}>();

const emit = defineEmits(['click']);

function forwardClick(...args: unknown[]): void {
  emit('click', args);
}

function handleItemClick(e: DxTreeViewTypes.ItemClickEvent<SideNavigationItem>): void {
  if (!e.itemData?.path || props.compactMode) {
    return;
  }
  void router.push(e.itemData.path);

  e.event?.stopPropagation();
}

function updateSelection(): void {
  if (!treeViewRef.value?.instance) {
    return;
  }

  treeViewRef.value.instance.selectItem(route.path);
}

onMounted(() => {
  updateSelection();
  if (props.compactMode) {
    treeViewRef?.value?.instance.collapseAll();
  }
});

watch(
  () => route.path,
  updateSelection,
);

watch(
  () => props.compactMode,
  () => {
    if (props.compactMode) {
      treeViewRef.value?.instance.collapseAll();
    } else {
      updateSelection();
      void treeViewRef.value?.instance.expandItem(route.path);
    }
  },
);
</script>

<style scoped lang="scss">
@use "@/variables" as *;
.dx-drawer-overlap .side-navigation-menu::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 10px;
  pointer-events: none;
  box-shadow: inset 0 4px 8px rgba(0, 0, 0, 0.05);
  z-index: 2000;
}

.dx-drawer-overlap .side-navigation-menu::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  pointer-events: none;
  background:
    linear-gradient(
      to bottom,
      rgba(0,0,0,0.15),
      rgba(0,0,0,0)
    );
  z-index: 2000;
}

.side-navigation-menu {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  height: 100%;
  width: 250px !important;

  &:deep(.menu-container) {
    min-height: 100%;
    display: flex;
    flex: 1;
    background-color: var(--side-panel-background);
    padding-top: var(--toolbar-vertical-padding);
    padding-bottom: var(--footer-height);
    .dx-treeview {
      // ## Long text positioning
      white-space: nowrap;
      // ##
      // ## Icon width customization
      .dx-treeview-item {
        padding-left: 0;
        flex-direction: row-reverse;
        border-radius: 0;

        .dx-icon {
          width: var(--side-panel-min-width) !important;
          margin: 0 !important;
        }
      }
      // ##
      // ## Arrow customization
      .dx-treeview-node {
        padding: 0 0 !important;
      }
      .dx-treeview-toggle-item-visibility {
        right: 10px;
        left: auto;
      }
      .dx-rtl .dx-treeview-toggle-item-visibility {
        left: 10px;
        right: auto;
      }
      // ##
      // ## Item levels customization
      .dx-treeview-node {
        &[aria-level="1"] {
          font-weight: bold;
          border-bottom: 1px solid var(--border-color);
        }
        &[aria-level="2"] .dx-treeview-item-content {
          font-weight: normal;
          padding: 0 0 0 var(--side-panel-min-width);
        }
      }
      // ##
    }
    // ##
  }
}
</style>
