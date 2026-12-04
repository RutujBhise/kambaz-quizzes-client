import { FaCheckCircle, FaPencilAlt, FaTrash } from "react-icons/fa";
import { BsPlus } from "react-icons/bs";
import { IoEllipsisVertical } from "react-icons/io5";
import * as client from "../../client";
import { useModulesStore } from "../../../store/modulesStore";
import { useRole } from "../../../account/useRole";

export default function ModuleControlButtons({ moduleId }: { moduleId: string }) {
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const editModule = useModulesStore((state) => state.editModule);
  const { isFaculty } = useRole();

  const onRemoveModule = async () => {
    await client.deleteModule(moduleId);
    deleteModule(moduleId);
  };

  return (
    <div className="flex items-center gap-2">
      {isFaculty && (
        <>
          <FaPencilAlt
            className="cursor-pointer text-blue-600"
            onClick={() => editModule(moduleId)}
            title="Edit module"
          />
          <FaTrash
            className="cursor-pointer text-red-600"
            onClick={onRemoveModule}
            title="Delete module"
          />
        </>
      )}
      <FaCheckCircle className="text-green-600" />
      {isFaculty && <BsPlus className="text-3xl" />}
      <IoEllipsisVertical className="text-xl" />
    </div>
  );
}
