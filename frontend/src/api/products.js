import api from "./axios";

export const getProducts = async () => {
    const response = await api.get("/products");
    return response.data;
};

export const createProduct = async (productData) => {
    const response = await api.post("/products", productData);
    return response.data;
};

export const updateProduct = async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData);
    return response.data;
}

export const toggleProductStatus = async (id) => {
    const response = await api.patch(`/products/${id}/toggle`);
    return response.data;
}

export const getActiveProducts = async () => {
    const response = await api.get("/products/active");
    return response.data;
}