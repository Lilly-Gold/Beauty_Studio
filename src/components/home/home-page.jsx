import { useState, useEffect } from 'react';

export default function HomePage({loading, stats}) {

    
    if (loading) {
        return <div className="flex justify-center items-center h-64">Loading dashboard...</div>;
    }

    return (
        <section>
            <h1 className="text-2xl font-bold mb-6">Dashboard Overview</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white shadow p-6 rounded-2xl border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-600">Total Services</h3>
                    <p className="text-4xl font-bold text-blue-600">{stats.totalServices}</p>
                </div>

                <div className="bg-white shadow p-6 rounded-2xl border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-600">Annual Revenue</h3>
                    <p className="text-4xl font-bold text-green-600">
                        ₦{stats.annualRevenue.toLocaleString()}
                    </p>
                </div>

                <div className="bg-white shadow p-6 rounded-2xl border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-600">Monthly Average</h3>
                    <p className="text-4xl font-bold text-purple-600">
                        ₦{(stats.annualRevenue / 12).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}
                    </p>
                </div>
            </div>

            <div className="bg-white shadow rounded-2xl p-6 border border-gray-100">
                <h2 className="text-xl font-semibold mb-4">Monthly Revenue</h2>
                <div className="space-y-3">
                    {stats.monthlyRevenue.map((month, index) => (
                        <div key={index} className="flex justify-between items-center py-2">
                            <span className="font-medium text-gray-700">
                                {new Date(month.month + '-01').toLocaleDateString('en-US', {
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </span>
                            <span className="font-semibold text-green-600">
                                 ₦{parseFloat(month.revenue).toLocaleString()}
                            </span>
                        </div>
                    ))}
                    {stats.monthlyRevenue.length === 0 && (
                        <p className="text-gray-500 text-center py-4">No revenue data available</p>
                    )}
                </div>
            </div>
        </section>
    );
}