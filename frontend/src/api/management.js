import client from "./client";

export const getDevices = async () => (await client.get("/device/list")).data;
export const createDevice = async (payload) => (await client.post("/device/create", payload)).data;
export const updateDevice = async (id, payload) =>
  (await client.put(`/device/update/${id}`, payload)).data;

export const getModels = async () => (await client.get("/model/list")).data;
export const createModel = async (payload) => (await client.post("/model/create", payload)).data;
export const activateModel = async (id) => (await client.post(`/model/activate/${id}`)).data;

export const getSystemConfig = async () => (await client.get("/config")).data;
export const updateSystemConfig = async (payload) => (await client.put("/config", payload)).data;
