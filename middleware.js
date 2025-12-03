import { jwtVerify } from "jose";
import { NextResponse } from "next/server";


export async function middleware(request) {
    //Get the path or route 
    const { pathname } = request.nextUrl

    //Get token from cookies
    const token = request.cookies.get("token")?.value;
    //console.log("here is the token:",token)

    //Get the public urls
    const publicAuthPages = ["/auth/login", "/auth/signup"];

    //Redirect authenticated users away from login or signup
    if (publicAuthPages.includes(pathname) && token) {
        try {
            await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET));
            return NextResponse.redirect(new URL("/admin", request.url))
        } catch (error) {
            console.log(error)

        }

    }

    //Protect all /admin routes except login and signup
    if (pathname.startsWith("/admin") && !publicAuthPages.includes(pathname)) {
        if (!token) {
            return NextResponse.redirect(new URL("/auth/login", request.url))
        }
        try {
            await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET))
            return NextResponse.next()
        } catch (error) {
            return NextResponse.redirect(new URL("/auth/login", request.url))
        }
    }
    return NextResponse.next()
}


//export const config ={
// matcher:['/admin/:path']
//} 