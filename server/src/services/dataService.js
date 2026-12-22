// Dashboard
export const getDashboard = (params) => api.get("/dashboard", { params });
export const getNetMovementDetails = (params) => api.get("/dashboard/net-movement", { params });