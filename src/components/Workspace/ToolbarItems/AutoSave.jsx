import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateActiveTabXml } from "../../../actions/tabActions";

// saves the workspace in the background, renders nothing
export default function AutoSave() {
  const dispatch = useDispatch();
  const xml = useSelector((state) => state.workspace.code.xml);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // only save on changes, not on mount (same as componentDidUpdate before)
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return undefined;
    }
    const saveTimer = setTimeout(() => {
      localStorage.setItem("autoSaveXML", xml);
      dispatch(updateActiveTabXml(xml));
    }, 400);
    return () => clearTimeout(saveTimer);
  }, [xml, dispatch]);

  return null;
}
