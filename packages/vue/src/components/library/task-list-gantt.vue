<template>
  <dx-gantt
    ref="dxGanttCmp"
    :task-list-width="500"
    :scale-type="'weeks'"
    @task-click="onTaskClick"
    :height="700"
  >
    <dx-tasks
      :data-source="props.tasks"
      :key-expr="'taskId'"
      :start-expr="'startDate'"
      :end-expr="'dueDate'"
      title-expr="text"
    />

    <dx-gantt-column
      data-field="text"
      caption="Subject"
      :width="300"
    />
    <dx-gantt-column
      data-field="startDate"
      caption="Start Date"
      data-type="date"
      sort-order="asc"
    />
    <dx-gantt-column
      data-field="dueDate"
      caption="Due Date"
      data-type="date"
    />

    <dx-gantt-toolbar>
      <dx-item
        name="undo"
        :options="toolbarItemOptions.undo"
      />
      <dx-item
        name="redo"
        :options="toolbarItemOptions.redo"
      />
      <dx-item name="separator" />
      <dx-item
        name="collapseAll"
        :options="toolbarItemOptions.collapseAll"
      />
      <dx-item
        name="expandAll"
        :options="toolbarItemOptions.expandAll"
      />
      <dx-item name="separator" />
      <dx-item
        name="addTask"
        :options="toolbarItemOptions.addTask"
      />
      <dx-item
        name="deleteTask"
        :options="toolbarItemOptions.deleteTask"
      />
      <dx-item name="separator" />
      <dx-item
        name="zoomIn"
        :options="toolbarItemOptions.zoomIn"
      />
      <dx-item
        name="zoomOut"
        :options="toolbarItemOptions.zoomOut"
      />
    </dx-gantt-toolbar>

    <dx-validation :auto-update-parent-tasks="true" />
    <dx-editing :enabled="true" />
  </dx-gantt>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { router } from '@/router';
import {
  DxGantt,
  DxTasks,
  DxEditing,
  DxValidation,
  DxColumn as DxGanttColumn,
  DxToolbar as DxGanttToolbar,
  DxItem,
  DxGanttTypes,
} from 'devextreme-vue/gantt';
import { Task } from '@/types/task';
import { jsPDF as JsPDF } from 'jspdf';
import { exportGantt } from 'devextreme/pdf_exporter';

const props = withDefaults(defineProps<{
  tasks: Task[]
}>(), {
  tasks: () => [],
});

const dxGanttCmp = ref<InstanceType<typeof DxGantt> | null>(null);

const onExporting = (): void => {
  const doc = new JsPDF();
  void exportGantt({
    jsPDFDocument: doc,
    component: dxGanttCmp.value.instance,
  }).then(() => {
    doc.save('Tasks.pdf');
  });
};

const navigateToDetails = (): void => {
  void router.push('/planning-task-details');
};

const onTaskClick = (e: DxGanttTypes.TaskClickEvent): void => {
  if (!e.event?.target?.closest('.dx-treelist-expanded, .dx-treelist-collapsed')) {
    navigateToDetails();
  }
};

const toolbarItemOptions = {
  undo: { icon: 'revert' },
  redo: { icon: 'redo' },
  collapseAll: { icon: 'arrowdown' },
  expandAll: { icon: 'arrowup' },
  addTask: { icon: 'add' },
  deleteTask: { icon: 'trash' },
  zoomIn: { icon: 'zoominoutline' },
  zoomOut: { icon: 'zoomoutoutline' },
};

defineExpose({
  onExporting,
});
</script>

<style scoped lang="scss">
.dx-gantt {
  border-radius: 8px;
}
</style>
