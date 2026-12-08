import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateActiveTabXml } from "../../../actions/tabActions";
import SaveIcon from "@/components/Pages/CodeEditor/SaveIcon";

export default function AutoSave() {
  const dispatch = useDispatch();
  const xml = useSelector((state) => state.workspace.code.xml);
  const [saved, setSaved] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // only save on changes, not on mount (same as componentDidUpdate before)
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return undefined;
    }
    let resetTimer;
    const saveTimer = setTimeout(() => {
      setSaved(true);
      localStorage.setItem("autoSaveXML", xml);
      dispatch(updateActiveTabXml(xml));
      resetTimer = setTimeout(() => setSaved(false), 1000);
    }, 400);
    return () => {
      clearTimeout(saveTimer);
      clearTimeout(resetTimer);
    };
  }, [xml, dispatch]);

  return (
    <div>
      <SaveIcon loading={saved} />
    </div>
  );
}
