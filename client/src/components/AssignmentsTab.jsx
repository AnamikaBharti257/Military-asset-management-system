import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../constants/roles";
import useModalForm from "../hooks/useModalForm";
import FilterBar from "./FilterBar";
import DataTable from "./DataTable";
import Modal from "./Modal";
import Field, { Select, inputClass, buttonClass } from "./Field";
import { getAssignments, createAssignment } from "../services/dataService";
import { formatDate, today } from "../utils/formatters";

export default function AssignmentsTab({ bases, equipmentTypes }) {
  const { user } = useAuth();
  const [filters, setFilters] = useState({});
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = user.role === ROLES.ADMIN;

  const load = () => {
    setLoading(true);
    getAssignments(filters)
      .then((res) => setRows(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filters]);

  const modal = useModalForm(
    () => ({ baseId: "", equipmentTypeId: "", quantity: "", personnelName: "", serviceId: "", assignedDate: today(), notes: "" }),
    (f) =>
      createAssignment({
        ...(isAdmin && { baseId: Number(f.baseId) }),
        equipmentTypeId: Number(f.equipmentTypeId),
        quantity: Number(f.quantity),
        personnelName: f.personnelName,
        serviceId: f.serviceId,
        assignedDate: f.assignedDate,
        notes: f.notes || undefined,
      }),
    load
  );

  const columns = [
    { header: "Date", render: (r) => formatDate(r.assignedDate) },
    { header: "Base", render: (r) => r.base.name },
    { header: "Equipment", render: (r) => r.equipmentType.name },
    { header: "Quantity", render: (r) => `${r.quantity} ${r.equipmentType.unit}` },
    { header: "Assigned to", render: (r) => `${r.personnelName} (${r.serviceId})` },
    { header: "Recorded by", render: (r) => r.createdBy.name },
  ];

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={modal.openForm} className={buttonClass}>+ New Assignment</button>
      </div>

      <FilterBar bases={bases} equipmentTypes={equipmentTypes} onApply={setFilters} />
      <DataTable columns={columns} rows={rows} loading={loading} />

      {modal.open && (
        <Modal title="New Assignment" onClose={modal.close} onSubmit={modal.submit} submitting={modal.saving} error={modal.error}>
          {isAdmin ? (
            <Field label="Base">
              <Select name="baseId" value={modal.form.baseId} onChange={modal.set} items={bases} placeholder="Select base" required />
            </Field>
          ) : (
            <Field label="Base">
              <input disabled value={user.baseName} className={`${inputClass} bg-gray-100`} />
            </Field>
          )}
          <Field label="Equipment Type">
            <Select name="equipmentTypeId" value={modal.form.equipmentTypeId} onChange={modal.set} items={equipmentTypes} placeholder="Select equipment" required />
          </Field>
          <Field label="Quantity">
            <input type="number" min="1" name="quantity" value={modal.form.quantity} onChange={modal.set} className={inputClass} required />
          </Field>
          <Field label="Personnel Name">
            <input name="personnelName" value={modal.form.personnelName} onChange={modal.set} className={inputClass} required />
          </Field>
          <Field label="Service ID">
            <input name="serviceId" value={modal.form.serviceId} onChange={modal.set} className={inputClass} required />
          </Field>
          <Field label="Assigned Date">
            <input type="date" name="assignedDate" value={modal.form.assignedDate} onChange={modal.set} className={inputClass} required />
          </Field>
          <Field label="Notes (optional)">
            <input name="notes" value={modal.form.notes} onChange={modal.set} className={inputClass} />
          </Field>
        </Modal>
      )}
    </div>
  );
}