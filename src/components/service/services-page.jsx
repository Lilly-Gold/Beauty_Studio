"use client";

import { useState, useEffect } from "react";
import { ServicesModal } from "../services/services-modal";
import axios from "axios";
import { fetchServices } from "@/lib/app-loader";

export default function ServicesPage({ services_ = [], loading = false }) {
    const [serviceModal, setServiceModal] = useState(false);
    const [services, setServices] = useState(services_);
    const [editingService, setEditingService] = useState(null);

    const handleServiceAdded = (newService) => {
        setServices(prev => [newService, ...prev]);
        setServiceModal(false);
        fetchServices();
    };

    const handleServiceUpdated = (updatedService) => {
        setServices(prev => prev.map(service =>
            service.id === updatedService.id ? updatedService : service
        ));
        setEditingService(null);
        setServiceModal(false);
    };

    const handleEditService = (service) => {
        setEditingService(service);
        setServiceModal(true);
    };
    const handleDeleteService = async (serviceId) => {
        if (!confirm('Are you sure you want to delete this service?')) {
            return;
        }

        try {
            const response = await fetch(`/api/services/${serviceId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                let errorMessage = `HTTP error! status: ${response.status}`;
                try {
                    const errorResult = await response.json();
                    errorMessage = errorResult.message || errorMessage;
                } catch (parseError) {
                    errorMessage = response.statusText || errorMessage;
                }
                throw new Error(errorMessage);
            }


            const result = await response.json();


            setServices(prev => prev.filter(service => service.id !== serviceId));
            alert(result.message || 'Service deleted successfully');

        } catch (error) {
            console.error('Error deleting service:', error);
            alert(`Failed to delete service: ${error.message}`);
        }
    };


    const closeModal = () => {
        setServiceModal(false);
        setEditingService(null);
    };

    const openAddModal = () => {
        setEditingService(null);
        setServiceModal(true);
    };

    return (
        <section className="relative">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Services Management</h1>
                <button
                    className="font-bold text-white bg-blue-500 rounded-lg px-6 py-3 hover:bg-blue-700 transition-colors"
                    onClick={openAddModal}
                >
                    Add New Service
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Loading services...</span>
                </div>
            ) : services.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No services found. Add your first service!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((service) => (
                        <ServiceCard
                            key={service.id}
                            service={service}
                            onEdit={handleEditService}
                            onDelete={handleDeleteService}
                        />
                    ))}
                </div>
            )}

            {serviceModal && (
                <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
                    <ServicesModal
                        closeModal={closeModal}
                        onServiceAdded={handleServiceAdded}
                        onServiceUpdated={handleServiceUpdated}
                        editingService={editingService}
                    />
                </div>
            )}
        </section>
    );
}

function ServiceCard({ service, onEdit, onDelete }) {
    const [openModal, setOpenModal] = useState(false);
    const [showActions, setShowActions] = useState(false);

    return (
        <>
            {openModal && <ServiceModal service={service} closeModal={() => setOpenModal(!openModal)} />}

            <div
                className="bg-white shadow rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-shadow relative cursor-pointer"
                onMouseEnter={() => setShowActions(true)}
                onMouseLeave={() => setShowActions(false)}
            >
                {showActions && (
                    <div className="absolute top-3 right-3 flex gap-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit(service);
                            }}
                            className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
                            title="Edit Service"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete(service.id);
                            }}
                            className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors shadow-sm"
                            title="Delete Service"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                )}


                <div onClick={() => setOpenModal(!openModal)}>
                    <h3 className="text-xl font-semibold text-gray-800 mb-3 pr-12">{service.name}</h3>

                    <div className="space-y-3">
                        <p className="text-2xl font-bold text-green-600">₦{service.price}</p>

                        <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                            {service.category}
                        </span>

                        {service.description && (
                            <div className="pt-2 border-t border-gray-100">
                                <p className="text-gray-600 text-sm">{service.description}</p>
                            </div>
                        )}

                        <p className="text-xs text-gray-500">
                            Added: {new Date(service.created_at).toLocaleDateString()}
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

function ServiceModal({ service, closeModal }) {
    console.log(service)
    const date = new Date().toISOString().slice(0, 10)

    const [form, setForm] = useState({
        customer_name: "",
        service_name: service.name,
        amount_paid: service.price,
        transaction_date: date,
        discount: 0
    });

    const [amount, setAmount] = useState(service.price)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            if (!form.customer_name.trim()) {
                throw new Error("Customer name is required")
            }

            const transactionData = {
                customer_name: form.customer_name,
                service_name: form.service_name,
                amount_paid: form.amount_paid,
                transaction_date: form.transaction_date,
                discount: form.discount
            };

            console.log("Submitting transaction:", transactionData);

            const response = await axios.post("/api/transaction/add", transactionData)

            if (response.status === 200 || response.status === 201) {
                console.log("Transaction saved successfully");
                alert("Transaction saved successfully!");
                closeModal();
            } else {
                throw new Error("Failed to save transaction");
            }

        } catch (error) {
            console.error('Error saving transaction:', error);
            const errorMessage = error.response?.data?.message || error.response?.data || error.message || "Failed to save transaction";
            setError(errorMessage);
            alert(`Error: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    }

    function discountedPrice(e) {
        const discountPercentage = Number(e) || 0;
        const discountedAmount = (discountPercentage / 100) * service.price;
        const finalPrice = service.price - discountedAmount;

        setAmount(finalPrice > 0 ? finalPrice : 0);

        setForm((prev) => ({
            ...prev,
            discount: discountPercentage,
            amount_paid: finalPrice > 0 ? finalPrice : 0
        }));
    }

    const handleCustomerNameChange = (e) => {
        setForm(prev => ({
            ...prev,
            customer_name: e.target.value
        }));
    };

    const handleDateChange = (e) => {
        setForm(prev => ({
            ...prev,
            transaction_date: e.target.value
        }));
    };

    return (
        <>
            <section className="fixed inset-0 bg-black/10 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-gray-800">Add New Transaction</h1>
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
                                Customer Name *
                            </label>
                            <input
                                value={form.customer_name}
                                name="customer_name"
                                type="text"
                                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                                required
                                onChange={handleCustomerNameChange}
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Service Name *
                            </label>
                            <input
                                value={service.name}
                                name="service_name"
                                type="text"
                                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500 bg-gray-50"
                                readOnly
                                required
                                disabled={loading}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Amount Paid *
                            </label>
                            <input
                                value={amount}
                                name="amount_paid"
                                type="number"
                                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500 bg-gray-50"
                                readOnly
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
                                name="transaction_date"
                                type="date"
                                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                                required
                                onChange={handleDateChange}
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Discount (%)
                            </label>
                            <input
                                value={form.discount}
                                name="discount"
                                type="number"
                                min="0"
                                max="100"
                                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-500"
                                onChange={(e) => discountedPrice(e.target.value)}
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
                                {loading ? 'Saving...' : 'Save Transaction'}
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </>
    )
}