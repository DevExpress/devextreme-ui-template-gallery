export const formEditorProps = {
  'element-attr': { class: 'form-editor' },
  'input-attr': { class: 'form-editor-input' },
  'styling-mode': 'filled',
  'value-change-event': 'keyup input change',
};

const {
  'value-change-event': valueChangeEvent,
  'input-attr': inputAttr,
  ...formSelectBoxProps
} = formEditorProps;

export { formSelectBoxProps };
