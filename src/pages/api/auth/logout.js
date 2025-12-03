export default async function handler(req, res) {
    if (req.method === 'POST') {
        try {
            console.log('User logout request received');


            res.status(200).json({
                success: true,
                message: 'Logged out successfully',
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error('Logout error:', error);

            res.status(200).json({
                success: true,
                message: 'Logout completed',
                timestamp: new Date().toISOString()
            });
        }
    } else {
        res.status(405).json({
            success: false,
            error: 'Method not allowed'
        });
    }
}