import { useEffect, useState } from "react";
import MainLayout from "../components/MainLayout";
import { getProducts, createProduct, updateProduct, toggleProductStatus } from "../api/products";
import ProductForm from "../components/ProductForm";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    description: "",
    image_url: "",
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      console.error(err);
      alert("Gagal mengambil produk");
    }
  };

  const handleCreateProduct = async (productData) => {
    try {
      await createProduct(productData);
      fetchProducts();
      alert("Product berhasil ditambah");
      setShowForm(false);
    } catch (err) {
      console.error(err);
      alert("Gagal menambahkan produk");
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      stock: product.stock,
      description: product.description,
      image_url: product.image_url,
    });
  };

  const handleUpdateProduct = async (productData) => {
    try {
      await updateProduct(editingProduct.id, productData);
      alert("Produk berhasil diperbarui");
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert("Gagal memperbarui produk");
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleProductStatus(id);
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert("Gagal mengubah status produk");
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const sortedProducts = [...products].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];

    if (sortBy === "name") {
      aValue = aValue?.toLowerCase() || "";
      bValue = bValue?.toLowerCase() || "";
    }

    if (sortOrder === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const SortIcon = ({ field }) => {
    if (sortBy !== field) {
      return (
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    return sortOrder === "asc" ? (
      <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Products</h1>
            <p className="text-gray-400">Manage your product inventory</p>
          </div>
          
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-linear-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg shadow-purple-500/50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Product
          </button>
        </div>

        {products.length === 0 ? (
          <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl p-12 border border-purple-500 border-opacity-30 shadow-2xl text-center">
            <div className="bg-linear-to-r from-purple-600 to-pink-600 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/50">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">No Products Yet</h2>
            <p className="text-gray-400 mb-6">Start by adding your first product</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-linear-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg shadow-purple-500/50"
            >
              Add Your First Product
            </button>
          </div>
        ) : (
          <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl border border-purple-500 border-opacity-30 shadow-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-700 bg-opacity-50">
                    <th className="text-left px-6 py-4">
                      <button
                        onClick={() => handleSort("name")}
                        className="flex items-center gap-2 text-gray-300 hover:text-white font-semibold transition-colors"
                      >
                        Product Name
                        <SortIcon field="name" />
                      </button>
                    </th>
                    <th className="text-left px-6 py-4">
                      <button
                        onClick={() => handleSort("price")}
                        className="flex items-center gap-2 text-gray-300 hover:text-white font-semibold transition-colors"
                      >
                        Price
                        <SortIcon field="price" />
                      </button>
                    </th>
                    <th className="text-left px-6 py-4">
                      <button
                        onClick={() => handleSort("stock")}
                        className="flex items-center gap-2 text-gray-300 hover:text-white font-semibold transition-colors"
                      >
                        Stock
                        <SortIcon field="stock" />
                      </button>
                    </th>
                    <th className="text-left px-6 py-4">
                      <span className="text-gray-300 font-semibold">Status</span>
                    </th>
                    <th className="text-center px-6 py-4">
                      <span className="text-gray-300 font-semibold">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedProducts.map((product) => (
                    <tr
                      key={product.id}
                      className={`border-t border-gray-700 hover:bg-gray-700 hover:bg-opacity-30 transition-all ${
                        !product.is_active ? "opacity-50" : ""
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="w-12 h-12 rounded-lg object-cover"
                              onError={(e) => {
                                e.target.src = "https://via.placeholder.com/48?text=No+Image";
                              }}
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-linear-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                              </svg>
                            </div>
                          )}
                          <div>
                            <p className="text-white font-semibold">{product.name}</p>
                            <p className="text-gray-400 text-sm">{product.description?.substring(0, 50) || "No description"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-purple-400 font-semibold">Rp {product.price?.toLocaleString()}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-white font-medium ${product.stock < 10 ? "text-red-400" : ""}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            product.is_active
                              ? "bg-green-500 bg-opacity-20 text-green-200"
                              : "bg-gray-500 bg-opacity-20 text-gray-400"
                          }`}
                        >
                          {product.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEditClick(product)}
                            className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-lg transition-all"
                            title="Edit"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleToggle(product.id)}
                            className={`p-2 rounded-lg transition-all ${
                              product.is_active
                                ? "bg-red-600 hover:bg-red-700 text-white"
                                : "bg-green-600 hover:bg-green-700 text-white"
                            }`}
                            title={product.is_active ? "Deactivate" : "Activate"}
                          >
                            {product.is_active ? (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                              </svg>
                            ) : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {showForm && (
          <ProductForm
            onSubmit={handleCreateProduct}
            onClose={() => setShowForm(false)}
          />
        )}

        {editingProduct && (
          <ProductForm
            onSubmit={handleUpdateProduct}
            onClose={() => setEditingProduct(null)}
            initialData={editingProduct}
          />
        )}
      </div>
    </MainLayout>
  );
};

export default Products;