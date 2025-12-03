import pool from '../../../lib/db';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const client = await pool.connect();


        const servicesCountResult = await client.query('SELECT COUNT(*) FROM services');
        const totalServices = parseInt(servicesCountResult.rows[0].count);


        const annualRevenueResult = await client.query(`
            SELECT COALESCE(SUM(amount_paid), 0) as total_revenue 
            FROM service_transactions 
            WHERE transaction_date >= DATE_TRUNC('year', CURRENT_DATE)
        `);
        const annualRevenue = parseFloat(annualRevenueResult.rows[0].total_revenue);


        const monthlyRevenueResult = await client.query(`
            SELECT 
                TO_CHAR(DATE_TRUNC('month', transaction_date), 'YYYY-MM') as month,
                SUM(amount_paid) as revenue
            FROM service_transactions
            WHERE transaction_date >= CURRENT_DATE - INTERVAL '12 months'
            GROUP BY DATE_TRUNC('month', transaction_date)
            ORDER BY month DESC
            LIMIT 12
        `);

        client.release();

        const responseData = {
            totalServices: totalServices,
            annualRevenue: annualRevenue,
            monthlyRevenue: monthlyRevenueResult.rows
        };

        res.status(200).json(responseData);

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);

        const emptyResponse = {
            totalServices: 0,
            annualRevenue: 0,
            monthlyRevenue: []
        };

        res.status(200).json(emptyResponse);
    }
}