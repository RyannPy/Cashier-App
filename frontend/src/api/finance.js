import api from "./axios";

export const getFinanceSummary = () =>
    api.get("/finance/summary");

export const getFinanceToday = () =>
    api.get("/finance/summary/today");

export const getDailyFinance = (start, end) =>
    api.get(`/finance/daily?start=${start}&end=${end}`);

export const getTopProducts = (limit = 5) =>
    api.get(`/finance/top-products?limit=${limit}`);