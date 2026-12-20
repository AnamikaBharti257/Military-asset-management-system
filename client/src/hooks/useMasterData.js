import { useEffect, useState } from "react";
import { getBases, getEquipmentTypes } from "../services/dataService";

export default function useMasterData() {
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);

  useEffect(() => {
    Promise.all([getBases(), getEquipmentTypes()]).then(([b, e]) => {
      setBases(b.data);
      setEquipmentTypes(e.data);
    });
  }, []);

  return { bases, equipmentTypes };
}