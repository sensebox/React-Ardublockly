import * as Blockly from "blockly/core";

/**
 * Block types that must never end up in the trashcan.
 * They are start blocks that exist exactly once per workspace; restoring
 * them from the trashcan would create a duplicate.
 */
export const TRASHCAN_BLOCKED_TYPES = ["arduino_functions", "sensebox_start"];

/**
 * The trashcan binds `this.onDelete` as a change listener in its constructor,
 * so the override has to happen on the prototype before any workspace is
 * injected. Applies to every workspace (main, tutorial, basic mode).
 */
if (!Blockly.Trashcan.prototype.__startBlockFilterApplied) {
  const originalOnDelete = Blockly.Trashcan.prototype.onDelete;

  Blockly.Trashcan.prototype.onDelete = function (event) {
    if (
      event?.type === Blockly.Events.BLOCK_DELETE &&
      TRASHCAN_BLOCKED_TYPES.includes(event.oldJson?.type)
    ) {
      return;
    }
    return originalOnDelete.call(this, event);
  };

  Blockly.Trashcan.prototype.__startBlockFilterApplied = true;
}
