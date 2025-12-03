"use client"

import axios from "axios";
import { useState } from "react";

function EditTransactionModal({ transaction, onClose, onSave }) {
    const date = new Date().toISOString().slice(0, 10);

    const [form, setForm] = useState({
        customer_name: transaction.customer_name || "",
        amount_paid: transaction.amount_paid || "",
        transaction_date: transaction.transaction_date || date,
        discount: transaction.discount || 0
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const calculateDiscountedPrice = (discountPercentage) => {
        const discountValue = Number(discountPercentage) || 0;
        const originalAmount = parseFloat(transaction.amount_paid) || 0;

        const discountAmount = (discountValue / 100) * originalAmount;
        const finalAmount = originalAmount - discountAmount;

        return finalAmount > 0 ? finalAmount : 0;
    };

    const handleDiscountChange = (discountValue) => {
        const discountPercentage = Number(discountValue) || 0;
        const discountedAmount = calculateDiscountedPrice(discountPercentage);

        setForm(prev => ({
            ...prev,
            discount: discountPercentage,
            amount_paid: discountedAmount.toString()
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            if (!form.customer_name || !form.amount_paid) {
                throw new Error("Customer name and amount paid are required");
            }

            const updatedTransaction = {
                ...transaction,
                ...form,
                amount_paid: parseFloat(form.amount_paid)
            };

            await onSave(updatedTransaction);

        } catch (error) {
            console.error('Error updating transaction:', error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Edit Transaction</h1>
                    <button
                        className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                        onClick={onClose}
                        disabled={loading}
                    >
                        ×
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                        <strong>Error:</strong> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Service Name
                        </label>
                        <input
                            value={transaction.service_name}
                            type="text"
                            className="w-full border border-gray-300 rounded-lg p-3 bg-gray-50"
                            readOnly
                            disabled
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Customer Name *
                        </label>
                        <input
                            value={form.customer_name}
                            onChange={(e) => setForm(prev => ({
                                ...prev,
                                customer_name: e.target.value
                            }))}
                            type="text"
                            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Amount Paid (₦) *
                        </label>
                        <input
                            value={form.amount_paid}
                            onChange={(e) => setForm(prev => ({
                                ...prev,
                                amount_paid: e.target.value
                            }))}
                            type="number"
                            min="0"
                            step="0.01"
                            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Transaction Date
                        </label>
                        <input
                            value={form.transaction_date}
                            onChange={(e) => setForm(prev => ({
                                ...prev,
                                transaction_date: e.target.value
                            }))}
                            type="date"
                            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                            disabled={loading}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Discount (%)
                        </label>
                        <input
                            value={form.discount}
                            onChange={(e) => handleDiscountChange(e.target.value)}
                            type="number"
                            min="0"
                            max="100"
                            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                            disabled={loading}
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1 bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}


export default function SalesPage({ loading = false, transactions_ = [] }) {
    console.log("Transactions::", transactions_)
    const [transactions, setTransactions] = useState(transactions_);

    const [error, setError] = useState(null);

    const [editingTransaction, setEditingTransaction] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);

    const handleEditTransaction = (transaction) => {
        setEditingTransaction(transaction);
        setShowEditModal(true);
    };

    const handleDeleteTransaction = async (transactionId) => {
        if (!confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`/api/transactions/${transactionId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const result = await response.json();

            if (!response.ok) {
                const errorMessage = result.message ||
                    result.error ||
                    `HTTP error! status: ${response.status}`;
                throw new Error(errorMessage);
            }

            setTransactions(prev => prev.filter(t => t.id !== transactionId));
            alert('Transaction deleted successfully');

        } catch (error) {
            console.error('Error deleting transaction:', error);
            alert(`Failed to delete transaction: ${error.message}`);
        }
    };

    const handleSaveEdit = async (updatedTransaction) => {
        try {
            const response = await fetch(`/api/transactions/${updatedTransaction.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    customer_name: updatedTransaction.customer_name,
                    amount_paid: updatedTransaction.amount_paid,
                    transaction_date: updatedTransaction.transaction_date,
                    discount: updatedTransaction.discount
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                const errorMessage = result.message ||
                    result.error ||
                    `HTTP error! status: ${response.status}`;
                throw new Error(errorMessage);
            }

            setTransactions(prev => prev.map(t =>
                t.id === updatedTransaction.id ? { ...t, ...result.data } : t
            ));

            setShowEditModal(false);
            setEditingTransaction(null);
            alert('Transaction updated successfully');

        } catch (error) {
            console.error('Error updating transaction:', error);
            alert(`Failed to update transaction: ${error.message}`);
        }
    };

    console.log('transactions array: ', transactions)

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading transactions...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                <strong>Error: </strong>{error}
            </div>
        );
    }

    return (
        <>
            <div className="space-y-6">
                {/* SEARCH FILTER SECTION */}
                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Search by Service Name
                            </label>
                            <input
                                type="text"
                                placeholder="Enter service name..."
                                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                                onChange={(e) => {
                                    const searchTerm = e.target.value.toLowerCase();
                                    if (searchTerm) {
                                        const filtered = transactions_.filter(t =>
                                            t.service_name && t.service_name.toLowerCase().includes(searchTerm)
                                        );
                                        setTransactions(filtered);
                                    } else {
                                        setTransactions(transactions_);
                                    }
                                }}
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Search by Amount Paid
                            </label>
                            <input
                                type="number"
                                placeholder="Enter amount..."
                                min="0"
                                step="0.01"
                                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                                onChange={(e) => {
                                    const amount = parseFloat(e.target.value);
                                    if (!isNaN(amount) && e.target.value !== '') {
                                        const filtered = transactions_.filter(t =>
                                            t.amount_paid && parseFloat(t.amount_paid) === amount
                                        );
                                        setTransactions(filtered);
                                    } else {
                                        setTransactions(transactions_);
                                    }
                                }}
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Filter by Date
                            </label>
                            <input
                                type="date"
                                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                                onChange={(e) => {
                                    const selectedDate = e.target.value;
                                    if (selectedDate) {
                                        const filtered = transactions_.filter(t =>
                                            t.transaction_date && t.transaction_date === selectedDate
                                        );
                                        setTransactions(filtered);
                                    } else {
                                        setTransactions(transactions_);
                                    }
                                }}
                            />
                        </div>
                        <div className="flex items-end">
                            <button
                                onClick={() => setTransactions(transactions_)}
                                className="bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors font-medium whitespace-nowrap w-full"
                            >
                                Clear Filters
                            </button>
                        </div>
                    </div>
                </div>
                {/* END OF SEARCH FILTER SECTION */}

                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-800">Recent Transactions</h1>
                    <div className="text-sm text-gray-500">
                        Total: {transactions.length} transactions
                    </div>
                </div>

                {transactions.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                        <p className="text-gray-500 text-lg">No transactions found</p>
                    </div>
                ) : (
                    <div className="bg-white shadow rounded-2xl border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            ID
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Service Name
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Amount Paid
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Customer Name
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Transaction Date
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Discount
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {transactions.map((t, i) => (
                                        <tr key={t.id || i} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {t.id}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {t.service_name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-green-600">
                                                    ₦{parseFloat(t.amount_paid).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {t.customer_name || "N/A"}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {new Date(t.transaction_date).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {t.discount ? `${t.discount}%` : "0%"}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-2">
                                                    <button
                                                        onClick={() => handleEditTransaction(t)}
                                                        className="inline-flex items-center justify-center p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                                                        title="Edit Transaction"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteTransaction(t.id)}
                                                        className="inline-flex items-center justify-center p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                                                        title="Delete Transaction"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                            <div className="flex justify-between items-center">
                                <div className="text-sm text-gray-500">
                                    Showing {transactions.length} transactions
                                </div>
                                <div className="text-sm text-gray-500">
                                    Total Revenue: ₦{transactions.reduce((sum, t) => sum + parseFloat(t.amount_paid), 0).toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {showEditModal && editingTransaction && (
                <EditTransactionModal
                    transaction={editingTransaction}
                    onClose={() => {
                        setShowEditModal(false);
                        setEditingTransaction(null);
                    }}
                    onSave={handleSaveEdit}
                />
            )}
        </>
    )
}