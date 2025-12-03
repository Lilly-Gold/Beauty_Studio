import axios from "axios";

export const fetchDashboardStats = async () => {
    try {
        const response = await fetch('/api/dashboard/stats');
        const data = await response.json();
        console.log("Response Data: ", data)
        return data
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
    }
};

export const fetchServices = async () => {
    try {
        const response = await fetch('/api/services');
        if (!response.ok) {
            throw new Error(`Failed to fetch services: ${response.status}`);
        }
        const result = await response.json();
        if (result.success) {
            return result.data
        } else {
            throw new Error(result.error || 'Failed to load services');
        }
    } catch (error) {
        console.error('Error fetching services:', error);
        return []
    }
};

export async function getSales() {
    try {
        const res = await axios.get("/api/transaction/add")
        console.log(res.data.data)
        return res.data.data
    } catch (error) {
        console.log(error)
        return []
    } 
}



