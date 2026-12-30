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

// The wrapper does not raise update:model-value when the form is reset to the empty value it
// is bound to, so the show-password button follows valueChanged. The event is passed on: a
// listener falling through from the form would be merged with this one, and not be called.
function onValueChanged(e: ValueChangedEvent): void {
  valueState.value = e.value;
  emit('value-changed', e);
}

function switchMode(): void {
  isPasswordMode.value = !isPasswordMode.value;
}
</script>
