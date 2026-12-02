import * as Blockly from "blockly/core";
import {
  designImage,
  emptyDesign,
  HEIGHT,
  WIDTH,
} from "@/components/Blockly/fields/displayDesign";

const SCALE = 2;

/** A derived preview of the block's design; only the mutation is saved. */
export default class DisplayDesignPreview extends Blockly.FieldImage {
  constructor() {
    super(
      designImage(emptyDesign(), SCALE),
      WIDTH * SCALE + 4,
      HEIGHT * SCALE + 4,
      Blockly.Msg.sensebox_display_designer_open,
      (field) => {
        field.getSourceBlock().getField("EDITOR").showEditor();
      },
    );
  }

  isSerializable() {
    return false;
  }

  initView() {
    super.initView();
    this.refresh();
  }

  refresh() {
    const design = this.getSourceBlock()?.design_ || emptyDesign();
    // Update the image directly without generating additional change events.
    this.doValueUpdate_(designImage(design, SCALE));
  }
}
