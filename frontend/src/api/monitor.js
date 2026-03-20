import client from "./client";

export const fetchRealtimeSummary = async () => {
  const { data } = await client.get("/monitor/realtime");
  return data;
};

export const processDeviceFrame = async (deviceId) => {
  const { data } = await client.post(`/monitor/process/${deviceId}`);
  return data;
};
