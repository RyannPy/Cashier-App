import api from "./axios";

export const createTransaction = async (items) => {
    const response = await api.post("/transactions/", { items });
    return response.data;
}

export const getTransactions = async () => {
    const response = await api.get("/transactions/transactions");
    return response.data;
}

export const getTransactionDetail = async (transactionId) => {
    const response = await api.get(`/transactions/${transactionId}`);
    return response.data;
}