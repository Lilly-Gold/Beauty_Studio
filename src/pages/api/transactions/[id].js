import pool from '@/lib/db';

export default async function handler(req, res) {
    const { id } = req.query;

    res.setHeader('Content-Type', 'application/json');

    if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
            success: false,
            message: "Invalid transaction ID"
        });
    }

    const transactionId = parseInt(id);

    switch (req.method) {
        case 'PUT':
            let updateClient;
            try {
                const { customer_name, amount_paid, transaction_date, discount } = req.body;

                console.log('Updating transaction:', {
                    id: transactionId,
                    customer_name,
                    amount_paid,
                    transaction_date,
                    discount
                });

                if (!customer_name || !amount_paid) {
                    return res.status(400).json({
                        success: false,
                        message: "Customer name and amount paid are required fields"
                    });
                }

                if (isNaN(amount_paid) || parseFloat(amount_paid) <= 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Amount paid must be a positive number"
                    });
                }

                updateClient = await pool.connect();

                const updateResult = await updateClient.query(
                    `UPDATE service_transactions 
                     SET customer_name = $1, 
                         amount_paid = $2, 
                         transaction_date = $3, 
                         discount = $4
                     WHERE id = $5 
                     RETURNING *`,
                    [customer_name, parseFloat(amount_paid), transaction_date, discount || 0, transactionId]
                );

                if (updateResult.rows.length === 0) {
                    if (updateClient) updateClient.release();
                    return res.status(404).json({
                        success: false,
                        message: "Transaction not found"
                    });
                }

                const updatedTransaction = updateResult.rows[0];
                console.log('Transaction updated successfully:', updatedTransaction);

                if (updateClient) updateClient.release();

                res.status(200).json({
                    success: true,
                    message: "Transaction updated successfully",
                    data: updatedTransaction
                });

            } catch (error) {
                console.error("Update transaction error:", error);
                res.status(500).json({
                    success: false,
                    message: "Internal server error",
                    error: error.message
                });
            } finally {
      
            }
            break;

        case 'DELETE':
            let deleteClient;
            try {
                deleteClient = await pool.connect();

                const checkResult = await deleteClient.query(
                    'SELECT * FROM service_transactions WHERE id = $1',
                    [transactionId]
                );

                if (checkResult.rows.length === 0) {
                    if (deleteClient) deleteClient.release();
                    return res.status(404).json({
                        success: false,
                        message: "Transaction not found"
                    });
                }

                const deleteResult = await deleteClient.query(
                    'DELETE FROM service_transactions WHERE id = $1 RETURNING *',
                    [transactionId]
                );

                const deletedTransaction = deleteResult.rows[0];
                console.log('Transaction deleted successfully:', deletedTransaction);

                if (deleteClient) deleteClient.release();

                res.status(200).json({
                    success: true,
                    message: "Transaction deleted successfully",
                    data: deletedTransaction
                });

            } catch (error) {
                console.error("Delete transaction error:", error);
                res.status(500).json({
                    success: false,
                    message: "Internal server error",
                    error: error.message
                });
            } finally {
                
            }
            break;

        case 'GET':
            let getClient;
            try {
                getClient = await pool.connect();

                const getResult = await getClient.query(
                    `SELECT * FROM service_transactions WHERE id = $1`,
                    [transactionId]
                );

                if (getResult.rows.length === 0) {
                    if (getClient) getClient.release();
                    return res.status(404).json({
                        success: false,
                        message: "Transaction not found"
                    });
                }

                const transaction = getResult.rows[0];

                if (getClient) getClient.release();

                res.status(200).json({
                    success: true,
                    message: "Transaction retrieved successfully",
                    data: transaction
                });

            } catch (error) {
                console.error("Get transaction error:", error);
                res.status(500).json({
                    success: false,
                    message: "Internal server error",
                    error: error.message
                });
            } finally {
                
            }
            break;

        default:
            res.status(405).json({
                success: false,
                message: `Method ${req.method} not allowed`
            });
    }
}