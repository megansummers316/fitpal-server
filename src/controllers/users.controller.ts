import express, { Request, Response, Router } from "express";
import User from '../models/user.model.js';
import jwt from "jsonwebtoken";

const router: Router = express.Router();

//create 1hr jwt with user data for auth. called after successful login
const generateToken = (user: any): string => {
    const jwtPayload = {
        id: user._id,
        username: user.username
    };

    const jwtOptions = { expiresIn: 3600 };

    //create digitally signed token
    return jwt.sign(jwtPayload, process.env.JWT_SECRET!, jwtOptions);
}

//creates secure http-only cookie holding jwt (not accessible via client-side JS)
const setTokenCookie = (res: Response, token: string): void => {
    res.cookie('authToken', token, {
        httpOnly: true, //clientSide JS cannot access the cookie
        secure: process.env.NODE_ENV === 'production' ? true : false,
        sameSite: 'none'
    })
};

router.post('/register', async (req: Request, res: Response) => {
    try {
        const duplicateUser = await User.findOne({ username: req.body.username });
        if (duplicateUser) throw new Error('User already exists');

        //password length check
        if (req.body.password.length < 8) throw new Error('Password must be at least 8 characters long');

        //create user with just username first
        const user = new User({ username: req.body.username });
        //hash and set password
        await user.setPassword(req.body.password);
        //save to db
        await user.save();
        //send response
        return res.status(201).json(user);
    } catch (err: unknown) {
        const message: string = err instanceof Error ?err.message : 'Registration Failed';
        console.log(message);
        return res.status(400).json(message);
    }
    
});

router.post('/login', async (req: Request, res: Response) => {
    try {
        const user = await User.findOne({ username: req.body.username });
        if (!user) throw new Error('Invalid Login');

        const result = await user.authenticate(req.body.password);
        if (!result.user) throw new Error('Invalid Login');

        //success user found

        //create jwt with user data
        const authToken: string = generateToken(result.user);
        //store jwt in secure httpOnly cookie (returned automatically to client with response)
        setTokenCookie(res, authToken);

        return res.status(200).json(result.user.username);
    } catch (err: unknown) {
        return res.status(401).json('Invalid Login');
    }
});

router.get('/logout', (req: Request, res: Response) => {
    res.clearCookie('authToken'); //clear httpOnly cookie with jwt
    return res.status(200).json({msg: 'Logged out'});
});

export default router; //makes router public to all coding files