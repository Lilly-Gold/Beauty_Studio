"use client"
import { useState, useEffect } from "react"

export function ServicesModal({ closeModal, onServiceAdded, onServiceUpdated, editingService }) {
    const [form, setForm] = useState({
        name: "",
        category: "",
        price: "",
        description: ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const categories = [
        "Hair Services",
        "Nail Services",
        "Makeup",
        "Skincare",
        "Other"
    ];

    useEffect(() => {
        if (editingService) {
            setForm({
                name: editingService.name || "",
                category: editingService.category || "",
                price: editingService.price || "",
                description: editingService.description || ""
            });
        } else {
            setForm({
                name: "",
                category: "",
                price: "",
                description: ""
            });
        }
    }, [editingService]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            
            if (!form.name || !form.price || !form.category) {
                throw new Error("Name, price, and category are required");
            }

            let response;
            let url = '/api/services';
            let method = 'POST';

            if (editingService) {
                url = `/api/services/${editingService.id}`;
                method = 'PUT';
            }

            response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: form.name,
                    category: form.category,
                    price: parseFloat(form.price),
                    description: form.description
                }),
            });

            
            if (!response.ok) {
                let errorMessage = `HTTP error! status: ${response.status}`;
                try {
                    const errorResult = await response.json();
                    errorMessage = errorResult.message || errorResult.error || errorMessage;
                } catch (parseError) {
                    errorMessage = response.statusText || errorMessage;
                }
                throw new Error(errorMessage);
            }

        
            const result = await response.json();

            
            console.log("Service saved successfully!");

            if (editingService && onServiceUpdated) {
                onServiceUpdated(result.data);
            } else if (!editingService && onServiceAdded) {
                onServiceAdded(result.data);
            }
            closeModal();

        } catch (error) {
            console.error('Error saving service:', error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">
                        {editingService ? 'Edit Service' : 'Add New Service'}
                    </h1>
                    <button
                        className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                        onClick={closeModal}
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
                            Service Name *
                        </label>
                        <input
                            value={form.name}
                            name="name"
                            type="text"
                            required
                            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., Hair Braiding, Manicure"
                            onChange={(e) => setForm((prev) => ({
                                ...prev,
                                name: e.target.value
                            }))}
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Price (₦) *
                        </label>
                        <input
                            value={form.price}
                            name="price"
                            type="number"
                            required
                            min="0"
                            step="50"
                            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                            placeholder="0.00"
                            onChange={(e) => setForm((prev) => ({
                                ...prev,
                                price: e.target.value
                            }))}
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Category *
                        </label>
                        <select
                            value={form.category}
                            name="category"
                            required
                            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                            onChange={(e) => setForm((prev) => ({
                                ...prev,
                                category: e.target.value
                            }))}
                            disabled={loading}
                        >
                            <option value="">Select a category</option>
                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description (Optional)
                        </label>
                        <textarea
                            value={form.description}
                            name="description"
                            rows="3"
                            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                            placeholder="Describe the service..."
                            onChange={(e) => setForm((prev) => ({
                                ...prev,
                                description: e.target.value
                            }))}
                            disabled={loading}
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={closeModal}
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
                            {editingService ? 'Update Service' : 'Save Service'}
                        </button>
                    </div>
                </form>
            </div>
        </section>
    )
}