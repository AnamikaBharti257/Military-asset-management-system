import { useState } from "react";
import useMasterData from "../hooks/useMasterData";
import AssignmentsTab from "../components/AssignmentsTab";
import ExpendituresTab from "../components/ExpendituresTab";

export default function AssignmentsPage() {
  const { bases, equipmentTypes } = useMasterData();
  const [tab, setTab] = useState("assignments");

  const tabClass = (name) =>
    `px-4 py-2 text-sm font-semibold border-b-2 ${
      tab === name ? "border-slate-800 text-slate-900" : "border-transparent text-gray-500"
    }`;

  return (
    <div>
      <h1 className="mb-2 text-xl font-bold">Assignments & Expenditures</h1>

      <div className="mb-4 flex border-b">
        <button className={tabClass("assignments")} onClick={() => setTab("assignments")}>Assignments</button>
        <button className={tabClass("expenditures")} onClick={() => setTab("expenditures")}>Expenditures</button>
      </div>

      {tab === "assignments" ? (
        <AssignmentsTab bases={bases} equipmentTypes={equipmentTypes} />
      ) : (
        <ExpendituresTab bases={bases} equipmentTypes={equipmentTypes} />
      )}
    </div>
  );
}