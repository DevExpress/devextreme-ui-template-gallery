<template>
  <dx-text-box
    :model-value="value"
    :styling-mode="stylingMode"
    :placeholder="placeholder"
    :mode="isPasswordMode ? 'password' : 'text'"
    value-change-event="keyup input change"
    @update:model-value="changeValue"
    @value-changed="onValueChanged"
  >
    <dx-button
      name="today"
      location="after"
      :options="{
        visible: valueState?.length > 0,
        icon: isPasswordMode ? 'eyeopen' : 'eyeclose',
        hoverStateEnabled: false,
        activeStateEnabled: false,
        stylingMode: 'text',
        onClick: switchMode,
      }"
    />
    <dx-validator
      :validation-rules="[
        { type: 'required', message: 'Password is required' }, ...validators]"
    />
  </dx-text-box>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { DxTextBox, DxButton } from 'devextreme-vue/text-box';
import type { ValueChangedEvent } from 'devextreme/ui/text_box';
import { DxValidationRule, DxValidator } from 'devextreme-vue/validator';

const props = withDefaults(defineProps<{
  value?: string,
  stylingMode?: string,
  placeholder?: string,
  validators?: typeof DxValidationRule[],
}>(), {
  value: '',
  stylingMode: 'filled',
  placeholder: '',
  validators: () => [],
});

const emit = defineEmits(['update:model-value', 'value-changed']);

const valueState = ref(props.value);
const isPasswordMode = ref(true);

function changeValue(newValue: string): void {
  emit('update:model-value', newValue);
}

// The wrapper raises update:model-value only when the value differs from the bound one, so a
// validation group reset to the empty bound value does not raise it. The show-password button
// follows the editor's own value instead, which valueChanged reports in every case. The event
// is declared and passed on, because a listener of the form falling through to the text box
// would be merged with this one into an array, which the widget does not call.
function onValueChanged(e: ValueChangedEvent): void {
  valueState.value = e.value;
  emit('value-changed', e);
}

function switchMode(): void {
  isPasswordMode.value = !isPasswordMode.value;
}
</script>
