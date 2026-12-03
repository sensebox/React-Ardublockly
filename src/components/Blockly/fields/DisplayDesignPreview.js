import * as Blockly from "blockly/core";
import {
  designImage,
  designImageSize,
  emptyDesign,
} from "@/components/Blockly/fields/displayDesign";

// px per display pixel, roughly the size of the display blocks in senseBox:basic
const SCALE = 1.5;
const SIZE = designImageSize(SCALE);

/** A derived preview of the block's design; only the mutation is saved. */
export default class DisplayDesignPreview extends Blockly.FieldImage {
  constructor() {
    super(
      designImage(emptyDesign(), SCALE),
      SIZE.width,
      SIZE.height,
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
