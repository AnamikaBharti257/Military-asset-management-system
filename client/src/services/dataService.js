import api from "./api";

// Dropdown data
export const getBases = () => api.get("/bases");
export const getEquipmentTypes = () => api.get("/equipment-types");

// Purchases
export const getPurchases = (params) => api.get("/purchases", { params });
export const createPurchase = (data) => api.post("/purchases", data);

// Transfers
export const getTransfers = (params) => api.get("/transfers", { params });
export const createTransfer = (data) => api.post("/transfers", data);

// Assignments
export const getAssignments = (params) => api.get("/assignments", { params });
export const createAssignment = (data) => api.post("/assignments", data);

// Expenditures
export const getExpenditures = (params) => api.get("/expenditures", { params });
export const createExpenditure = (data) => api.post("/expenditures", data);

// Dashboard
export const getDashboard = (params) => api.get("/dashboard", { params });
export const getNetMovementDetails = (params) => api.get("/dashboard/net-movement", { params });