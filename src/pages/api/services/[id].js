import pool from '@/lib/db';

export default async function handler(req, res) {
    const { id } = req.query;

    res.setHeader('Content-Type', 'application/json');

    if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
            message: "Invalid service ID"
        });
    }

    switch (req.method) {
        case 'PUT':
            
            let updateClient;
            try {
                const { name, description, price, category } = req.body;

                
                if (!name || !price || !category) {
                    return res.status(400).json({
                        message: "Name, price, and category are required fields"
                    });
                }

                if (isNaN(price) || parseFloat(price) <= 0) {
                    return res.status(400).json({
                        message: "Price must be a positive number"
                    });
                }

                updateClient = await pool.connect();

                
                const updateResult = await updateClient.query(
                    `UPDATE services 
                     SET name = $1, description = $2, price = $3, category = $4, updated_at = CURRENT_TIMESTAMP
                     WHERE id = $5 
                     RETURNING *`,
                    [name, description || '', parseFloat(price), category, parseInt(id)]
                );

                if (updateResult.rows.length === 0) {
                    return res.status(404).json({
                        message: "Service not found"
                    });
                }

                const updatedService = updateResult.rows[0];

                res.status(200).json({
                    message: "Service updated successfully",
                    data: updatedService
                });

            } catch (error) {
                console.log("Update error:", error);
                res.status(500).json({
                    message: "Internal server error",
                    data: error.message
                });
            } finally {
                if (updateClient) updateClient.release();
            }
            break;

        case 'DELETE':
            const { id } = req.query;

            

            let deleteClient;
            try {
                deleteClient = await pool.connect();

                
                const deleteResult = await deleteClient.query(
                    'DELETE FROM services WHERE id = $1 RETURNING *',
                    [id]
                );

            
                if (deleteResult.rows.length === 0) {
                    return res.status(404).json({
                        message: "Service not found"
                    });
                }

                res.status(200).json({
                    message: "Service deleted successfully",
                    data: deleteResult.rows[0] 
                });

            } catch (error) {
                console.log("Delete error:", error);
                res.status(500).json({
                    message: "Internal server error",
                    data: error.message
                });
            } finally {
                if (deleteClient) deleteClient.release();
            }
            break;

        case 'GET':
          
            let getClient;
            try {
                getClient = await pool.connect();

                const getResult = await getClient.query(
                    'SELECT * FROM services WHERE id = $1',
                    [id]
                );

                if (getResult.rows.length === 0) {
                    return res.status(404).json({
                        message: "Service not found"
                    });
                }

                res.status(200).json({
                    message: "Service retrieved successfully",
                    data: getResult.rows[0]
                });

            } catch (error) {
                console.log("Get error:", error);
                res.status(500).json({
                    message: "Internal server error",
                    data: error.message
                });
            } finally {
                if (getClient) getClient.release();
            }
            break;

        default:
            res.status(405).json({
                message: `Method ${req.method} not allowed`
            });
    }
}