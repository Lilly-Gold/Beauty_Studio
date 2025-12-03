import pool from "../../../lib/db";


export default async function handler(req, res) {
    const client = await pool.connect();
    if (req.method === 'GET') {
        try {
            const transactions = await client.query("SELECT * From service_transactions")
            res.status(200).json({ message: "Service rendered successfully", data: transactions.rows })
        } catch (error) {
            console.log(error)
        }
    }
    if (req.method === 'POST') {
        const { customer_name, service_name, amount_paid, transaction_date, discount } = req.body
        try {
            client.query(`INSERT INTO service_transactions (customer_name, service_name, amount_paid, transaction_date, discount)
                 VALUES ('${customer_name}', '${service_name}','${amount_paid}','${transaction_date}', '${discount}')`)
            res.status(200).json({ message: "transaction created successfully" })
        } catch (e) {
            res.status(500).json({ message: "Internal server error" })
            console.log(e)
        }
    }
}