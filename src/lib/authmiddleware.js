import jwt from "jsonwebtoken"
export default function authenticateToken(req, res) {
    const token = req.cookies.token
    //&&  (req.headers.cookie.split(";").find(row =>

    // row.startsWith("token="))?.split("=")[1]
    if (!token) {
        res.status(401).json({ error: "Not authenticated" })
        return null
    }

    try {
        const user = jwt.verify(token, process.env.JWT_SECRET);
        return user
    } catch {
        res.status(403).json({ error: "Invalid Token" })
        return null
    }


}