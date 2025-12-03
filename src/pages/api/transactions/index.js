import pool from '@/lib/db';

export default async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (req.method === 'GET') {
        let client;
        try {
            client = await pool.connect();

            const result = await client.query(`
                SELECT * FROM service_transactions 
                ORDER BY transaction_date DESC, created_at DESC
            `);

            client.release();

            res.status(200).json({
                success: true,
                message: "Transactions retrieved successfully",
                data: result.rows
            });

        } catch (error) {
            console.error('Error fetching transactions:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch transactions',
                error: error.message
            });
        } finally {
            if (client) client.release();
        }
    }

    else if (req.method === 'POST') {
        let client;
        try {
            
            const { service_name, customer_name, amount_paid, transaction_date, discount } = req.body;

            
            if (!customer_name || !amount_paid) {
                return res.status(400).json({
                    success: false,
                    message: "Customer name and amount paid are required fields"
                });
            }

            client = await pool.connect();

            
            const result = await client.query(
                `INSERT INTO service_transactions 
                 (customer_name, amount_paid, transaction_date, discount) 
                 VALUES ($1, $2, $3, $4) 
                 RETURNING *`,
                [customer_name, parseFloat(amount_paid), transaction_date || new Date().toISOString().split('T')[0], discount || 0]
            );

            const newTransaction = result.rows[0];

            client.release();

            res.status(201).json({
                success: true,
                message: "Transaction created successfully",
                data: newTransaction
            });

        } catch (error) {
            console.error('Error creating transaction:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to create transaction',
                error: error.message
            });
        } finally {
            if (client) client.release();
        }
    }

    else {
        res.status(405).json({
            success: false,
            message: `Method ${req.method} not allowed`
        });
    }
}