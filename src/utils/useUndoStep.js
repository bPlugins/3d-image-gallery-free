import { useDispatch } from "@wordpress/data";

/**
 * WordPress joins changes to the same setting into one undo step. Run an add, a copy, a
 * delete or a sort through this, and it gets a step of its own.
 */
const useUndoStep = () => {
  const { __unstableMarkLastChangeAsPersistent: closeStep } = useDispatch("core/block-editor");
  return (change) => {
    closeStep?.();
    change();
    closeStep?.();
  };
};

/** Whether items were added, removed or moved, not only edited. */
export const isListChange = (before = [], after = []) =>
  before.length !== after.length ||
  after.some((item, i) => item !== before[i] && before.includes(item));

export default useUndoStep;
