import { serialize } from "cookie";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { prisma } from "@/lib/prisma"



export default async function Login(req, res) {
    switch (req.method) {
        case "POST":

            try {
                const loginData = req.body;
                const { email, password } = loginData;

                if (!email || !password) {
                    return res.status(400).json({ message: "Email and password are required" });
                }

                const user = await prisma.user.findUnique({
                    where: { email },
                });

                if (!user) {
                    return res.status(404).json({ mesage: "User not found" });
                }
                const ispasswordValid = (await bcrypt.compare(password, user.password));

                if (!ispasswordValid) {
                    return res.status(401).json({ message: "Invalid Credentials" });
                }

                //Create token
                const token = jwt.sign(
                    {
                        userId: user.id,
                        email: user.email
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: "1d"
                    }
                );

                //setting Cookie
                res.setHeader(
                    "Set-Cookie",
                    serialize("token", token, {
                        httpOnly: true,
                        secure: process.env.NODE_ENV === "production",
                        sameSite: "strict",
                        path: "/",
                        maxAge: 60 * 60 * 24,
                    })
                );
                //Send a sucessful response

                res.status(200).json({
                    message: "login Successful", data: {
                        id: user.id,
                        email: user.email
                    }
                });

            } catch (error) {
                console.error("Login error:", error);
                res.status(500).json({
                    message: "Internal Server Error",
                    error: process.env.NODE_ENV === "development" ? error.message : undefined
                });
                console.log(error)
            }

            break;

        default:
            res.status(405).json({ mesage: "Method not allowed" });

    }
}



