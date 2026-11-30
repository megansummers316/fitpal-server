import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface JwtPayload {
    id: string;
    username: string;
}

//request doesnt know what a user is. tell express we have an optional property in jwtPayload
declare global {
    namespace Express {
        interface Request {
            User?: JwtPayload;
        }
    }
}

//verify user from jwt
export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
    try {
        //check for cookie with jwt
        const token: string = req.cookies.authToken;
        if (!token) throw new Error('Unauthorized');

        //try to validate user from jwt
        const decode: JwtPayload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
        req.user = decode;
        next(); //continue to next method, including user in request
    } catch (err) {
        return res.status(401).json({ err: 'Unauthorized' });
    }
}