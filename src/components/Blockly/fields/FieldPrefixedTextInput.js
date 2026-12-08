import * as Blockly from "blockly/core";

/**
 * Text field whose value always starts with a fixed prefix.
 *
 * The prefix is shown inside the same text field as the rest of the value,
 * but it cannot be selected, overwritten or deleted while editing: the caret
 * is kept behind the prefix and edits that would touch it are applied to the
 * text after it instead.
 */
export default class FieldPrefixedTextInput extends Blockly.FieldTextInput {
  /**
   * @param {string} prefix Fixed start of the value.
   * @param {string=} value Initial value (with or without the prefix).
   * @param {Function=} validator Optional local validator.
   * @param {Object=} config Optional FieldTextInput config.
   */
  constructor(prefix, value, validator, config) {
    super(Blockly.Field.SKIP_SETUP);
    this.prefix_ = prefix;
    this.lastEditorText_ = null;
    this.onBeforeInput_ = this.onBeforeInput_.bind(this);
    this.clampSelection_ = this.clampSelection_.bind(this);
    if (config) this.configure_(config);
    this.setValue(value ?? prefix);
    if (validator) this.setValidator(validator);
  }

  doClassValidation_(newValue) {
    if (newValue === null || newValue === undefined) return null;
    const text = String(newValue);
    return text.startsWith(this.prefix_) ? text : this.prefix_ + text;
  }

  showEditor_(...args) {
    super.showEditor_(...args);
    if (!this.htmlInput_) return;
    this.lastEditorText_ = this.htmlInput_.value;
    // Blockly selects the whole text; select only the editable part.
    this.clampSelection_();
  }

  bindInputEvents_(htmlInput) {
    super.bindInputEvents_(htmlInput);
    htmlInput.addEventListener("beforeinput", this.onBeforeInput_);
    ["select", "keyup", "mouseup", "focus"].forEach((type) =>
      htmlInput.addEventListener(type, this.clampSelection_),
    );
  }

  unbindInputEvents_() {
    const htmlInput = this.htmlInput_;
    if (htmlInput) {
      htmlInput.removeEventListener("beforeinput", this.onBeforeInput_);
      ["select", "keyup", "mouseup", "focus"].forEach((type) =>
        htmlInput.removeEventListener(type, this.clampSelection_),
      );
    }
    super.unbindInputEvents_();
  }

  /** Keeps the caret and the selection behind the prefix. */
  clampSelection_() {
    const input = this.htmlInput_;
    if (!input) return;
    const p = this.prefix_.length;
    if (input.selectionStart < p) {
      input.setSelectionRange(p, Math.max(input.selectionEnd, p));
    }
  }

  /**
   * Redirects edits that would change the prefix (typing or pasting over it,
   * deleting into it) to the text after the prefix.
   */
  onBeforeInput_(e) {
    const input = this.htmlInput_;
    if (!input) return;
    const p = this.prefix_.length;
    const start = input.selectionStart ?? p;
    const end = input.selectionEnd ?? p;
    const isDelete = e.inputType.startsWith("delete");
    const isBackwardDelete = isDelete && e.inputType.includes("Backward");
    const touchesPrefix =
      start < p || (start === p && end === p && isBackwardDelete);
    if (!touchesPrefix) return;

    e.preventDefault();
    let data = "";
    if (
      [
        "insertText",
        "insertReplacementText",
        "insertFromPaste",
        "insertFromDrop",
      ].includes(e.inputType)
    ) {
      data = e.data ?? e.dataTransfer?.getData("text/plain") ?? "";
    } else if (!isDelete) {
      return;
    }
    const to = Math.max(end, p);
    input.value = input.value.slice(0, p) + data + input.value.slice(to);
    input.setSelectionRange(p + data.length, p + data.length);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  /** Fallback for edits that slipped past onBeforeInput_ (e.g. old browsers). */
  onHtmlInputChange(e) {
    const input = this.htmlInput_;
    if (input) {
      if (!input.value.startsWith(this.prefix_)) {
        input.value = this.lastEditorText_ ?? this.prefix_;
        const p = this.prefix_.length;
        input.setSelectionRange(p, p);
      }
      this.lastEditorText_ = input.value;
    }
    super.onHtmlInputChange(e);
  }
}
