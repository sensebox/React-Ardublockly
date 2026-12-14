import * as Blockly from "blockly/core";
import { getColour } from "@/components/Blockly/helpers/colour";
import * as Types from "@/components/Blockly/helpers/types";
import { FieldSlider } from "@blockly/field-slider";
import DisplayDesignerField from "@/components/Blockly/fields/DisplayDesignerField";
import DisplayDesignPreview from "@/components/Blockly/fields/DisplayDesignPreview";
import {
  emptyDesign,
  inputName,
  placeholders,
  sanitizeDesign,
} from "@/components/Blockly/fields/displayDesign";

Blockly.Blocks["sensebox_display_beginDisplay"] = {
  init: function () {
    this.appendDummyInput().appendField(
      Blockly.Msg.senseBox_display_beginDisplay,
    );
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(getColour().sensebox);
    this.setTooltip(Blockly.Msg.senseBox_display_beginDisplay_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
  },
};

Blockly.Blocks["sensebox_display_clearDisplay"] = {
  init: function () {
    this.appendDummyInput().appendField(
      Blockly.Msg.senseBox_display_clearDisplay,
    );
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(getColour().sensebox);
    this.setTooltip(Blockly.Msg.senseBox_display_clearDisplay_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
  },
};

Blockly.Blocks["sensebox_display_printDisplay"] = {
  init: function (block) {
    this.setColour(getColour().sensebox);
    this.appendDummyInput().appendField(
      Blockly.Msg.senseBox_display_printDisplay,
    );
    this.appendDummyInput()
      .appendField(Blockly.Msg.senseBox_display_color)
      .appendField(
        new Blockly.FieldDropdown([
          [Blockly.Msg.senseBox_display_white, "WHITE,BLACK"],
          [Blockly.Msg.senseBox_display_black, "BLACK,WHITE"],
        ]),
        "COLOR",
      );
    this.appendDummyInput()
      .appendField(Blockly.Msg.senseBox_display_setSize)
      .appendField(new FieldSlider(1, 1, 4), "SIZE");
    this.appendDummyInput()
      .appendField(Blockly.Msg.senseBox_display_printDisplay_x)
      .appendField(new FieldSlider(0, 0, 127), "X");
    this.appendDummyInput()
      .appendField(Blockly.Msg.senseBox_display_printDisplay_y)
      .appendField(new FieldSlider(0, 0, 63), "Y");
    this.appendValueInput("printDisplay")
      .appendField(Blockly.Msg.senseBox_display_printDisplay_value)
      .setCheck(null);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip(Blockly.Msg.senseBox_display_printDisplay_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
  },
  /**
   * Called whenever anything on the workspace changes.
   * Add warning if block is not nested inside a the correct loop.
   * @param {!Blockly.Events.Abstract} e Change event.
   * @this Blockly.Block
   */
  onchange: function (e) {
    var legal = false;
    // Is the block nested in a loop?
    var block = this;
    do {
      if (this.LOOP_TYPES.indexOf(block.type) !== -1) {
        legal = true;
        break;
      }
      block = block.getSurroundParent();
    } while (block);
    if (legal) {
      this.setWarningText(null);
    } else {
      this.setWarningText(Blockly.Msg.CONTROLS_FLOW_STATEMENTS_WARNING);
    }
  },
  LOOP_TYPES: ["sensebox_display_show"],
};

Blockly.Blocks["sensebox_display_fastPrint"] = {
  init: function (block) {
    this.setColour(getColour().sensebox);
    this.appendDummyInput().appendField(
      Blockly.Msg.senseBox_display_fastPrint_show,
    );
    this.appendValueInput("Title1", "Title1").appendField(
      Blockly.Msg.senseBox_display_fastPrint_title,
    );
    this.appendValueInput("Value1", "Value1").appendField(
      Blockly.Msg.senseBox_display_fastPrint_value,
    );
    this.appendValueInput("Dimension1", "Dimension1").appendField(
      Blockly.Msg.senseBox_display_fastPrint_dimension,
    );
    this.appendValueInput("Title2", "Title2").appendField(
      Blockly.Msg.senseBox_display_fastPrint_title,
    );
    this.appendValueInput("Value2", "Value2").appendField(
      Blockly.Msg.senseBox_display_fastPrint_value,
    );
    this.appendValueInput("Dimension2", "Dimension2").appendField(
      Blockly.Msg.senseBox_display_fastPrint_dimension,
    );
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip(Blockly.Msg.sensebox_display_fastPrint_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
  },
  /**
   * Called whenever anything on the workspace changes.
   * Add warning if block is not nested inside a the correct loop.
   * @param {!Blockly.Events.Abstract} e Change event.
   * @this Blockly.Block
   */
  onchange: function (e) {
    var legal = false;
    // Is the block nested in a loop?
    var block = this;
    do {
      if (this.LOOP_TYPES.indexOf(block.type) !== -1) {
        legal = true;
        break;
      }
      block = block.getSurroundParent();
    } while (block);
    if (legal) {
      this.setWarningText(null);
    } else {
      this.setWarningText(Blockly.Msg.CONTROLS_FLOW_STATEMENTS_WARNING);
    }
  },
  LOOP_TYPES: ["sensebox_display_show"],
};

Blockly.Blocks["sensebox_display_plotDisplay"] = {
  init: function () {
    this.setColour(getColour().sensebox);
    this.appendDummyInput().appendField(
      Blockly.Msg.senseBox_display_plotDisplay,
    );
    this.appendValueInput("Title", "Text").appendField(
      Blockly.Msg.senseBox_display_plotTitle,
    );
    this.appendValueInput("YLabel", "Text").appendField(
      Blockly.Msg.senseBox_display_plotYLabel,
    );
    this.appendValueInput("XLabel", "Text").appendField(
      Blockly.Msg.senseBox_display_plotXLabel,
    );
    this.appendValueInput("XRange1", "Number").appendField(
      Blockly.Msg.senseBox_display_plotXRange1,
    );
    this.appendValueInput("XRange2", "Number").appendField(
      Blockly.Msg.senseBox_display_plotXRange2,
    );
    this.appendValueInput("YRange1", "Number").appendField(
      Blockly.Msg.senseBox_display_plotYRange1,
    );
    this.appendValueInput("YRange2", "Number").appendField(
      Blockly.Msg.senseBox_display_plotYRange2,
    );
    this.setInputsInline(false);
    this.appendValueInput("XTick", "Number").appendField(
      Blockly.Msg.senseBox_display_plotXTick,
    );
    this.appendValueInput("YTick", "Number").appendField(
      Blockly.Msg.senseBox_display_plotYTick,
    );
    this.appendValueInput("TimeFrame", "Number").appendField(
      Blockly.Msg.senseBox_display_plotTimeFrame,
    );
    this.appendValueInput("plotDisplay")
      .appendField(Blockly.Msg.senseBox_display_printDisplay_value)
      .setCheck(null);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip(Blockly.Msg.senseBox_display_plotDisplay_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
  },
  /**
   * Called whenever anything on the workspace changes.
   * Add warning if block is not nested inside a the correct loop.
   * @param {!Blockly.Events.Abstract} e Change event.
   * @this Blockly.Block
   */
  onchange: function (e) {
    var legal = false;
    // Is the block nested in a loop?
    var block = this;
    do {
      if (this.LOOP_TYPES.indexOf(block.type) !== -1) {
        legal = true;
        break;
      }
      block = block.getSurroundParent();
    } while (block);
    if (legal) {
      this.setWarningText(null);
    } else {
      this.setWarningText(Blockly.Msg.CONTROLS_FLOW_STATEMENTS_WARNING);
    }
  },
  LOOP_TYPES: ["sensebox_display_show"],
};

Blockly.Blocks["sensebox_display_show"] = {
  init: function () {
    this.setColour(getColour().sensebox);
    this.appendDummyInput().appendField(Blockly.Msg.sensebox_display_show);
    this.appendStatementInput("SHOW");
    this.setTooltip(Blockly.Msg.sensebox_display_show_tip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};

Blockly.Blocks["sensebox_display_roboeyes"] = {
  init: function () {
    // var dropdown = new FieldGridDropdown(
    //   [
    //     [Blockly.Msg.sensebox_display_roboeyes_position_top_left, "NW"],
    //     [Blockly.Msg.sensebox_display_roboeyes_position_top, "N"],
    //     [Blockly.Msg.sensebox_display_roboeyes_position_top_right, "NE"],
    //     [Blockly.Msg.sensebox_display_roboeyes_position_left, "W"],
    //     [Blockly.Msg.sensebox_display_roboeyes_position_center, "DEFAULT"],
    //     [Blockly.Msg.sensebox_display_roboeyes_position_right, "E"],
    //     [Blockly.Msg.sensebox_display_roboeyes_position_bottom_left, "SW"],
    //     [Blockly.Msg.sensebox_display_roboeyes_position_bottom, "S"],
    //     [Blockly.Msg.sensebox_display_roboeyes_position_bottom_right, "SE"],
    //   ],
    //   () => {},
    //   { columns: 3 },
    // );
    const dropdown2 = new Blockly.FieldDropdown([
      [Blockly.Msg.sensebox_display_roboeyes_position_top_left, "NW"],
      [Blockly.Msg.sensebox_display_roboeyes_position_top, "N"],
      [Blockly.Msg.sensebox_display_roboeyes_position_top_right, "NE"],
      [Blockly.Msg.sensebox_display_roboeyes_position_left, "W"],
      [Blockly.Msg.sensebox_display_roboeyes_position_center, "DEFAULT"],
      [Blockly.Msg.sensebox_display_roboeyes_position_right, "E"],
      [Blockly.Msg.sensebox_display_roboeyes_position_bottom_left, "SW"],
      [Blockly.Msg.sensebox_display_roboeyes_position_bottom, "S"],
      [Blockly.Msg.sensebox_display_roboeyes_position_bottom_right, "SE"],
    ]);
    this.setColour(getColour().sensebox);
    this.appendDummyInput().appendField(Blockly.Msg.sensebox_display_roboeyes);
    this.appendDummyInput()
      .appendField(Blockly.Msg.sensebox_display_roboeyes_position)
      .appendField(dropdown2, "POSITION");
    this.appendDummyInput()
      .appendField(Blockly.Msg.sensebox_display_roboeyes_emotion)
      .appendField(
        new Blockly.FieldDropdown([
          [Blockly.Msg.sensebox_display_roboeyes_default, "DEFAULT"],
          [Blockly.Msg.sensebox_display_roboeyes_happy, "HAPPY"],
          [Blockly.Msg.sensebox_display_roboeyes_tired, "TIRED"],
          [Blockly.Msg.sensebox_display_roboeyes_angry, "ANGRY"],
        ]),
        "EMOTION",
      );
    this.setInputsInline(false);
    this.setTooltip(Blockly.Msg.sensebox_display_roboeyes_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};

Blockly.Blocks["sensebox_display_fillCircle"] = {
  init: function () {
    this.setColour(getColour().sensebox);
    this.appendDummyInput().appendField(
      Blockly.Msg.sensebox_display_fillCircle,
    );
    this.appendValueInput("X")
      .appendField(Blockly.Msg.senseBox_display_printDisplay_x)
      .setCheck(Types.NUMBER.compatibleTypes);
    this.appendValueInput("Y")
      .appendField(Blockly.Msg.senseBox_display_printDisplay_y)
      .setCheck(Types.NUMBER.compatibleTypes);
    this.appendValueInput("Radius")
      .appendField(Blockly.Msg.sensebox_display_fillCircle_radius)
      .setCheck(Types.NUMBER.compatibleTypes);
    this.appendDummyInput("fill")
      .appendField(Blockly.Msg.senseBox_display_filled)
      .appendField(new Blockly.FieldCheckbox("TRUE"), "FILL");
    this.setInputsInline(false);
    this.setTooltip(Blockly.Msg.senseBox_display_fillCircle_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
  /**
   * Called whenever anything on the workspace changes.
   * Add warning if block is not nested inside a the correct loop.
   * @param {!Blockly.Events.Abstract} e Change event.
   * @this Blockly.Block
   */
  onchange: function (e) {
    var legal = false;
    // Is the block nested in a loop?
    var block = this;
    do {
      if (this.LOOP_TYPES.indexOf(block.type) !== -1) {
        legal = true;
        break;
      }
      block = block.getSurroundParent();
    } while (block);
    if (legal) {
      this.setWarningText(null);
    } else {
      this.setWarningText(Blockly.Msg.CONTROLS_FLOW_STATEMENTS_WARNING);
    }
  },
  LOOP_TYPES: ["sensebox_display_show"],
};

Blockly.Blocks["sensebox_display_drawRectangle"] = {
  init: function () {
    this.setColour(getColour().sensebox);
    this.appendDummyInput().appendField(
      Blockly.Msg.sensebox_display_drawRectangle,
    );
    this.appendValueInput("X")
      .appendField(Blockly.Msg.senseBox_display_printDisplay_x)
      .setCheck(Types.NUMBER.compatibleTypes);
    this.appendValueInput("Y")
      .appendField(Blockly.Msg.senseBox_display_printDisplay_y)
      .setCheck(Types.NUMBER.compatibleTypes);
    this.appendValueInput("width")
      .appendField(Blockly.Msg.sensebox_display_drawRectangle_width)
      .setCheck(Types.NUMBER.compatibleTypes);
    this.appendValueInput("height")
      .appendField(Blockly.Msg.sensebox_display_drawRectangle_height)
      .setCheck(Types.NUMBER.compatibleTypes);
    this.appendDummyInput("fill")
      .appendField(Blockly.Msg.senseBox_display_filled)
      .appendField(new Blockly.FieldCheckbox("TRUE"), "FILL");
    this.setInputsInline(false);
    this.setTooltip(Blockly.Msg.senseBox_display_drawRectangle_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
  /**
   * Called whenever anything on the workspace changes.
   * Add warning if block is not nested inside a the correct loop.
   * @param {!Blockly.Events.Abstract} e Change event.
   * @this Blockly.Block
   */
  onchange: function (e) {
    var legal = false;
    // Is the block nested in a loop?
    var block = this;
    do {
      if (this.LOOP_TYPES.indexOf(block.type) !== -1) {
        legal = true;
        break;
      }
      block = block.getSurroundParent();
    } while (block);
    if (legal) {
      this.setWarningText(null);
    } else {
      this.setWarningText(Blockly.Msg.CONTROLS_FLOW_STATEMENTS_WARNING);
    }
  },
  LOOP_TYPES: ["sensebox_display_show"],
};

Blockly.Blocks["sensebox_display_image"] = {
  init: function (block) {
    this.setColour(getColour().sensebox);
    this.appendValueInput("drawImage")
      .appendField(Blockly.Msg.senseBox_display_image)
      .setCheck(Types.IMAGE.typeName);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip(Blockly.Msg.senseBox_display_image_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
  },
  /**
   * Called whenever anything on the workspace changes.
   * Add warning if block is not nested inside a the correct loop.
   * @param {!Blockly.Events.Abstract} e Change event.
   * @this Blockly.Block
   */
  onchange: function (e) {
    var legal = false;
    // Is the block nested in a loop?
    var block = this;
    do {
      if (this.LOOP_TYPES.indexOf(block.type) !== -1) {
        legal = true;
        break;
      }
      block = block.getSurroundParent();
    } while (block);
    if (legal) {
      this.setWarningText(null);
    } else {
      this.setWarningText(Blockly.Msg.CONTROLS_FLOW_STATEMENTS_WARNING);
    }
  },
  LOOP_TYPES: ["sensebox_display_show"],
};

/**
 * Display designer: shapes, texts and placeholders drawn in a graphical
 * editor. The design is stored as the block's mutation; every placeholder
 * becomes a value input named after its id, so attached blocks stay
 * connected when the design changes.
 */
Blockly.Blocks["sensebox_display_designer"] = {
  init: function () {
    this.design_ = emptyDesign();
    this.setColour(getColour().sensebox);
    this.appendDummyInput("HEADER")
      .appendField(Blockly.Msg.sensebox_display_designer)
      .appendField(new DisplayDesignerField(), "EDITOR");
    this.appendDummyInput("PREVIEW_ROW").appendField(
      new DisplayDesignPreview(),
      "PREVIEW",
    );
    this.appendDummyInput("OPTIONS")
      .appendField(Blockly.Msg.sensebox_display_designer_clear)
      .appendField(new Blockly.FieldCheckbox("TRUE"), "CLEAR");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip(Blockly.Msg.sensebox_display_designer_tooltip);
    this.setHelpUrl(Blockly.Msg.senseBox_display_helpurl);
  },
  mutationToDom: function () {
    const mutation = Blockly.utils.xml.createElement("mutation");
    mutation.setAttribute("design", JSON.stringify(this.design_));
    return mutation;
  },
  domToMutation: function (xmlElement) {
    let design;
    try {
      design = JSON.parse(xmlElement.getAttribute("design"));
    } catch (error) {
      design = null;
    }
    this.design_ = sanitizeDesign(design);
    this.updateShape_();
  },
  saveExtraState: function () {
    return { design: this.design_ };
  },
  loadExtraState: function (state) {
    this.design_ = sanitizeDesign(state?.design);
    this.updateShape_();
  },
  getDesign: function () {
    return JSON.parse(JSON.stringify(this.design_));
  },
  /** Applies a design from the editor as one undoable change. */
  setDesign: function (design) {
    const previousGroup = Blockly.Events.getGroup();
    if (!previousGroup) Blockly.Events.setGroup(true);
    try {
      const oldState = Blockly.Events.BlockChange.getExtraBlockState_(this);
      this.design_ = sanitizeDesign(design);
      this.updateShape_();
      const newState = Blockly.Events.BlockChange.getExtraBlockState_(this);
      if (oldState !== newState) {
        Blockly.Events.fire(
          new (Blockly.Events.get(Blockly.Events.BLOCK_CHANGE))(
            this,
            "mutation",
            null,
            oldState,
            newState,
          ),
        );
      }
    } finally {
      if (!previousGroup) Blockly.Events.setGroup(false);
    }
  },
  /** Rebuilds one value input per placeholder and keeps attached blocks. */
  updateShape_: function () {
    const wanted = placeholders(this.design_);
    const wantedNames = new Set(wanted.map(inputName));
    const attached = {};
    this.inputList
      .filter((input) => /^VALUE\d+$/.test(input.name))
      .forEach((input) => {
        const child = input.connection?.targetConnection;
        if (child && wantedNames.has(input.name)) attached[input.name] = child;
        this.removeInput(input.name);
      });
    wanted.forEach((shape) => {
      const label =
        shape.type === "bar"
          ? `${shape.name} (${shape.min}–${shape.max})`
          : shape.name;
      const input = this.appendValueInput(inputName(shape))
        .setAlign(Blockly.inputs.Align.RIGHT)
        .appendField(label);
      if (shape.type === "bar") input.setCheck(Types.NUMBER.compatibleTypes);
      const child = attached[inputName(shape)];
      if (child && !child.isConnected()) input.connection.connect(child);
    });
    this.getField("PREVIEW")?.refresh();
  },
  /**
   * Called whenever anything on the workspace changes.
   * Add warning if block is not nested inside a the correct loop.
   * @param {!Blockly.Events.Abstract} e Change event.
   * @this Blockly.Block
   */
  onchange: function (e) {
    var legal = false;
    // Is the block nested in a loop?
    var block = this;
    do {
      if (this.LOOP_TYPES.indexOf(block.type) !== -1) {
        legal = true;
        break;
      }
      block = block.getSurroundParent();
    } while (block);
    if (legal) {
      this.setWarningText(null);
    } else {
      this.setWarningText(Blockly.Msg.CONTROLS_FLOW_STATEMENTS_WARNING);
    }
  },
  LOOP_TYPES: ["sensebox_display_show"],
};
