import client from "./client";

export const fetchHistoryEvents = async (range = "today") => {
  const { data } = await client.get("/history/events", { params: { range } });
  return data;
};

export const fetchHistorySummary = async (range = "today") => {
  const { data } = await client.get("/history/summary", { params: { range } });
  return data;
};

export const exportHistoryCsv = async (range = "today") => {
  const response = await client.get("/history/export", {
    params: { range },
    responseType: "blob"
  });
  return response.data;
};
