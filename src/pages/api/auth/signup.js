import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma"

export default async function Signup(req, res) {
    switch (req.method) {
        case "POST":
            try {
                const signUpData = req.body;
                const { fullname, username, email, password } = signUpData;
                console.log(req.body)
              

                if (!fullname || !username || !email || !password) {
                    return res.status(400).json({ message: "All fields are required" });
                }

                if (password.length < 8) {
                    return res.status(400).json({ message: "Password must be at least 8 characters" });
                }
                // if (email || password  (!found )) {
                //     return res.status(404).json({ message: "User not found" });

                // }

                const existingUser = await prisma.user.findUnique({

                    where: { email },
                });


                if (existingUser) {
                    return res.status(409).json({ message: "User already exists" });
                }

                const hashPassword = await bcrypt.hash(password, 10);


                await prisma.user.create({
                    data: {
                        fullname,
                        username: username,
                        email: email,
                        password: hashPassword,
                    },
                });
                res.status(200).json({ message: "Sign up successful", redirectTo: "/login" });
            } catch (error) {
                console.error("Signup error:", error);
                res.status(500).json({ message: "Internal server error" });
            }

            break;

        default:
            res.status(405).json({ mesage: "Method not allowed" });


    }
} 