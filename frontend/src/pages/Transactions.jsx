import { useEffect, useState } from "react";
import MainLayout from "../components/MainLayout";
import { getActiveProducts } from "../api/products";
import { createTransaction } from "../api/transactions";

const Transactions = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [sortBy, setSortBy] = useState("name");
  const [showConfirmation, setShowConfirmation] = useState(false);

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product_id === product.id);

      if (existingItem) {
        return prevCart.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...prevCart,
        {
          product_id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image_url: product.image_url,
        },
      ];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product_id === productId);
      
      if (existingItem && existingItem.quantity > 1) {
        return prevCart.map((item) =>
          item.product_id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      }
      
      return prevCart.filter((item) => item.product_id !== productId);
    });
  };

  const deleteFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.product_id !== productId));
  };

  const totalAmount = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getActiveProducts();
        setProducts(data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleSubmitTransaction = async () => {
    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }

    const payload = cart.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
    }));

    try {
      await createTransaction(payload);
      alert("Transaction completed successfully!");
      setCart([]);
      setShowConfirmation(false);
    } catch (error) {
      console.error("Error submitting transaction:", error);
      alert("Failed to submit transaction.");
    }
  };

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    } else if (sortBy === "price") {
      return a.price - b.price;
    }
    return 0;
  });

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500 mb-4"></div>
            <p className="text-white text-xl">Loading...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Kasir</h1>
            <p className="text-gray-400">Select products to add to cart</p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-gray-300 text-sm font-medium">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-800 bg-opacity-50 backdrop-blur-lg text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 border border-purple-500 border-opacity-30"
            >
              <option value="name">Name</option>
              <option value="price">Price</option>
            </select>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Products Grid */}
          <div className={`flex-1 transition-all duration-300 ${cart.length > 0 ? "pr-0" : ""}`}>
            {products.length === 0 ? (
              <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl p-12 border border-purple-500 border-opacity-30 shadow-2xl text-center">
                <div className="bg-linear-to-r from-purple-600 to-pink-600 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/50">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white mb-3">No Active Products</h2>
                <p className="text-gray-400">No products available for sale at the moment</p>
              </div>
            ) : (
              <div className={`grid gap-4 ${cart.length > 0 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'}`}>
                {sortedProducts.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => addToCart(product)}
                    className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl overflow-hidden border border-purple-500 border-opacity-30 shadow-lg hover:shadow-purple-500/50 transition-all cursor-pointer transform hover:scale-105 duration-200"
                  >
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-32 object-cover"
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "flex";
                        }}
                      />
                    ) : null}
                    <div
                      className="w-full h-32 bg-linear-to-br from-purple-600 to-pink-600 flex items-center justify-center"
                      style={{ display: product.image_url ? "none" : "flex" }}
                    >
                      <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    <div className="p-3">
                      <h3 className="text-white font-bold text-sm mb-1 line-clamp-2">{product.name}</h3>
                      <p className="text-purple-400 font-semibold text-base">Rp {product.price.toLocaleString()}</p>
                      {product.stock && (
                        <p className="text-gray-400 text-xs mt-1">Stock: {product.stock}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart Sidebar */}
          {cart.length > 0 && (
            <div className="w-96 shrink-0">
              <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl border border-purple-500 border-opacity-30 shadow-2xl sticky top-6">
                <div className="p-6 border-b border-gray-700">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-white">Cart</h2>
                    <span className="bg-linear-to-r from-purple-600 to-pink-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)} items
                    </span>
                  </div>
                </div>

                <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.product_id}
                      className="bg-gray-700 bg-opacity-50 rounded-lg p-4 border border-gray-600 hover:border-purple-500 transition-all"
                    >
                      <div className="flex items-start gap-3">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-16 h-16 rounded-lg object-cover"
                            onError={(e) => {
                              e.target.style.display = "none";
                              e.target.nextSibling.style.display = "flex";
                            }}
                          />
                        ) : null}
                        <div
                          className="w-16 h-16 rounded-lg bg-linear-to-br from-purple-600 to-pink-600 flex items-center justify-center shrink-0"
                          style={{ display: item.image_url ? "none" : "flex" }}
                        >
                          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="text-white font-semibold">{item.name}</h4>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteFromCart(item.product_id);
                              }}
                              className="text-red-400 hover:text-red-300 transition-colors"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                          <p className="text-purple-400 text-sm font-semibold mb-3">
                            Rp {item.price.toLocaleString()}
                          </p>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeFromCart(item.product_id);
                                }}
                                className="bg-gray-600 hover:bg-gray-500 text-white w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                              >
                                -
                              </button>
                              <span className="text-white font-bold w-8 text-center">{item.quantity}</span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addToCart({ id: item.product_id, name: item.name, price: item.price, image_url: item.image_url });
                                }}
                                className="bg-purple-600 hover:bg-purple-500 text-white w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-white font-bold">
                              Rp {(item.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 border-t border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xl font-bold text-white">Total:</span>
                    <span className="text-2xl font-bold text-purple-400">
                      Rp {totalAmount.toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={() => setShowConfirmation(true)}
                    className="w-full bg-linear-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg shadow-purple-500/50"
                  >
                    Complete Transaction
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Confirmation Modal */}
        {showConfirmation && (
          <div className="fixed inset-0 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 bg-opacity-95 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full border border-purple-500 border-opacity-50 shadow-2xl shadow-purple-500/30">
              <h3 className="text-2xl font-bold text-white mb-6">Confirm Transaction</h3>
              
              <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.product_id} className="flex items-center justify-between text-sm bg-gray-700 bg-opacity-50 rounded-lg p-3">
                    <div>
                      <p className="text-white font-medium">{item.name}</p>
                      <p className="text-gray-400">
                        {item.quantity} x Rp {item.price.toLocaleString()}
                      </p>
                    </div>
                    <p className="text-purple-400 font-bold">
                      Rp {(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-700 pt-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-white">Total Amount:</span>
                  <span className="text-2xl font-bold text-purple-400">
                    Rp {totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmation(false)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitTransaction}
                  className="flex-1 bg-linear-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg shadow-purple-500/50"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Transactions;