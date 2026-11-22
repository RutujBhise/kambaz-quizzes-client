"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import ModulesControls from "./ModulesControls";
import Module from "./Module";
import * as client from "../../client";
import { useModulesStore } from "../../../store/modulesStore";

export default function Modules() {
  const { cid } = useParams();
  const courseId = String(cid);
  const modules = useModulesStore((state) => state.modules);
  const setModules = useModulesStore((state) => state.setModules);

  useEffect(() => {
    const load = async () => {
      try {
        setModules(await client.findModulesForCourse(courseId));
      } catch {
        setModules([]);
      }
    };
    load();
  }, [courseId, setModules]);

  return (
    <div>
      <ModulesControls />
      <ul id="wd-modules" className="m-0 list-none p-0">
        {modules.map((module) => (
          <Module key={module._id} module={module} />
        ))}
      </ul>
    </div>
  );
}
