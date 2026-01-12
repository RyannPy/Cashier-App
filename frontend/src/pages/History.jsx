import { useEffect, useState } from "react";
import MainLayout from "../components/MainLayout";
import { getTransactions, getTransactionDetail } from "../api/transactions";

const History = () => {
  const [transactions, setTransactions] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [filterDate, setFilterDate] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    const data = await getTransactions();
    setTransactions(data);
  };

  const openDetail = async (transactionId) => {
    const res = await getTransactionDetail(transactionId);
    setSelectedTransaction(res);
  };

  const closeDetail = () => {
    setSelectedTransaction(null);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const filteredTransactions = transactions.filter((trx) => {
    if (!filterDate) return true;
    return trx.date?.startsWith(filterDate);
  });

  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];

    if (sortBy === "date") {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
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

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const totalItems = selectedTransaction?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Transaction History</h1>
            <p className="text-gray-400">View all past transactions</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-gray-300 text-sm font-medium">Filter Date:</label>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="bg-gray-800 bg-opacity-50 backdrop-blur-lg text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 border border-purple-500 border-opacity-30"
              />
              {filterDate && (
                <button
                  onClick={() => setFilterDate("")}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>

        {transactions.length === 0 ? (
          <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl p-12 border border-purple-500 border-opacity-30 shadow-2xl text-center">
            <div className="bg-linear-to-r from-purple-600 to-pink-600 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/50">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">No Transactions Yet</h2>
            <p className="text-gray-400">Transaction history will appear here once you make sales</p>
          </div>
        ) : sortedTransactions.length === 0 ? (
          <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl p-12 border border-purple-500 border-opacity-30 shadow-2xl text-center">
            <h2 className="text-2xl font-bold text-white mb-3">No Transactions Found</h2>
            <p className="text-gray-400">Try adjusting your filter</p>
          </div>
        ) : (
          <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl border border-purple-500 border-opacity-30 shadow-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-700 bg-opacity-50">
                    <th className="text-left px-6 py-4">
                      <button
                        onClick={() => handleSort("transaction_id")}
                        className="flex items-center gap-2 text-gray-300 hover:text-white font-semibold transition-colors"
                      >
                        Transaction ID
                        <SortIcon field="transaction_id" />
                      </button>
                    </th>
                    <th className="text-left px-6 py-4">
                      <button
                        onClick={() => handleSort("date")}
                        className="flex items-center gap-2 text-gray-300 hover:text-white font-semibold transition-colors"
                      >
                        Date
                        <SortIcon field="date" />
                      </button>
                    </th>
                    <th className="text-left px-6 py-4">
                      <button
                        onClick={() => handleSort("total_amount")}
                        className="flex items-center gap-2 text-gray-300 hover:text-white font-semibold transition-colors"
                      >
                        Total Amount
                        <SortIcon field="total_amount" />
                      </button>
                    </th>
                    <th className="text-center px-6 py-4">
                      <span className="text-gray-300 font-semibold">Action</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTransactions.map((trx) => (
                    <tr
                      key={trx.transaction_id}
                      className="border-t border-gray-700 hover:bg-gray-700 hover:bg-opacity-30 transition-all"
                    >
                      <td className="px-6 py-4">
                        <span className="text-white font-mono font-semibold">
                          #{trx.transaction_id}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span className="text-gray-300">{formatDate(trx.date)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-purple-400 font-bold text-lg">
                          Rp {trx.total_amount?.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <button
                            onClick={() => openDetail(trx.transaction_id)}
                            className="flex items-center gap-2 bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-lg shadow-purple-500/30"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 bg-gray-700 bg-opacity-30 border-t border-gray-700">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">
                  Showing {sortedTransactions.length} of {transactions.length} transactions
                </span>
                <span className="text-gray-400">
                  Total Revenue: <span className="text-purple-400 font-bold">
                    Rp {sortedTransactions.reduce((sum, trx) => sum + (trx.total_amount || 0), 0).toLocaleString()}
                  </span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Detail Modal */}
        {selectedTransaction && (
          <div className="fixed inset-0 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 bg-opacity-95 backdrop-blur-lg rounded-2xl p-8 max-w-2xl w-full border border-purple-500 border-opacity-50 shadow-2xl shadow-purple-500/30 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-white">Transaction Detail</h2>
                  <p className="text-gray-400 mt-1">
                    Transaction ID: <span className="text-purple-400 font-mono font-semibold">#{selectedTransaction.transaction_id}</span>
                  </p>
                </div>
                <button
                  onClick={closeDetail}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="bg-gray-700 bg-opacity-50 rounded-xl p-6 mb-6 border border-gray-600">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Date & Time</p>
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="text-white font-semibold">{formatDate(selectedTransaction.date)}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Total Items</p>
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      <p className="text-white font-semibold">{totalItems} items</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Items Purchased
                </h3>
                <div className="space-y-3">
                  {selectedTransaction.items?.map((item, index) => (
                    <div
                      key={item.product_id || index}
                      className="bg-gray-700 bg-opacity-50 rounded-lg p-4 border border-gray-600 hover:border-purple-500 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-white font-semibold text-lg">{item.product_name}</h4>
                        <span className="bg-purple-600 bg-opacity-30 text-purple-400 px-3 py-1 rounded-full text-sm font-bold">
                          x{item.quantity}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-gray-400 text-sm">
                          <span>Rp {item.price_at_time?.toLocaleString()}</span>
                          <span className="mx-2">×</span>
                          <span>{item.quantity}</span>
                        </div>
                        <div className="text-purple-400 font-bold text-lg">
                          Rp {(item.quantity * item.price_at_time)?.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-700 pt-6">
                <div className="bg-linear-to-r from-purple-600 to-pink-600 bg-opacity-20 rounded-xl p-6 border border-purple-500 border-opacity-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 text-sm mb-1">Total Amount</p>
                      <p className="text-3xl font-bold text-white">
                        Rp {selectedTransaction.total_amount?.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-linear-to-r from-purple-600 to-pink-600 p-4 rounded-full shadow-lg shadow-purple-500/50">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={closeDetail}
                  className="w-full bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default History;