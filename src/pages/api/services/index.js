import pool from '@/lib/db';

export default async function handler(req, res) {

    res.setHeader('Content-Type', 'application/json');

    if (req.method === 'GET') {

        let client;

        try {
            client = await pool.connect();
            console.log('Fetching all services from database...');

            const result = await client.query(`
        SELECT * FROM services 
        ORDER BY created_at DESC
      `);

            console.log(`Found ${result.rows.length} services`);

            res.status(200).json({
                success: true,
                data: result.rows
            });

        } catch (error) {
            console.error('Error fetching services:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to fetch services',
                message: error.message
            });
        } finally {
            if (client) client.release();
        }
    }

    else if (req.method === 'POST') {

        let client;

        try {
            const { name, description, price, category } = req.body;

            console.log('Received service creation request:', { name, price, category });

            if (!name || !price || !category) {
                return res.status(400).json({
                    success: false,
                    error: 'Name, price, and category are required fields'
                });
            }

            if (isNaN(price) || parseFloat(price) <= 0) {
                return res.status(400).json({
                    success: false,
                    error: 'Price must be a positive number'
                });
            }

            client = await pool.connect();

            const result = await client.query(
                `INSERT INTO services (name, description, price, category) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
                [name, description || '', parseFloat(price), category]
            );

            const newService = result.rows[0];
            console.log('Service created successfully:', newService);

            res.status(201).json({
                success: true,
                message: 'Service created successfully',
                data: newService
            });

        } catch (error) {
            console.error('Error creating service:', error);

            res.status(500).json({
                success: false,
                error: 'Failed to create service',
                message: error.message
            });
        } finally {
            if (client) client.release();
        }
    }

    else {
        res.status(405).json({
            success: false,
            error: `Method ${req.method} not allowed`
        });
    }
}