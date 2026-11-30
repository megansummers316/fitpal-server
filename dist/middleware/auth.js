import jwt from "jsonwebtoken";
//verify user from jwt
export const verifyToken = (req, res, next) => {
    try {
        //check for cookie with jwt
        const token = req.cookies.authToken;
        if (!token)
            throw new Error('Unauthorized');
        //try to validate user from jwt
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decode;
        next(); //continue to next method, including user in request
    }
    catch (err) {
        return res.status(401).json({ err: 'Unauthorized' });
    }
};
