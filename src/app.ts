import dotenv from "dotenv";
dotenv.config();

// express imports
import express, { Application } from "express";
import mongoose from "mongoose";
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUI from "swagger-ui-express";
import bodyParser from "body-parser"; // to read body of http POST / PUT requests
import cors from "cors";
import passport from "passport";
import cookieParser from "cookie-parser"; // read cookies with JWT
import { Strategy, ExtractJwt, type StrategyOptionsWithoutRequest } from "passport-jwt";

// local file imports
import exercises from './controllers/exercises.controller.js';
import User from './models/user.model.js';
import users from './controllers/users.controller.js';

// create new express application
const app: Application = express();
app.use(express.json()); //bodyParser.json());
app.use(cookieParser());

//mongoose db connection
const db: string = process.env.DB || '';
mongoose.connect(db, {})
    .then((res) => console.log('Connected to MongoDB'))
    .catch((err) => console.log(`Connection error: ${err}`));

//passport config for authentication
app.use(passport.initialize());
passport.use(User.createStrategy());

//enable session mgmt for users
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//jwt config
const jwtOptions: StrategyOptionsWithoutRequest = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET!
};
//jwt strategy
const strategy = new Strategy(jwtOptions, async (jwtPayload, callback) => {
    try {
        //look up user id in jwt payload
        const user = await User.findById(jwtPayload.id);
        if (!user) throw new Error('Unauthorized'); //user not found
        return callback(null, user); //user found, return user
    } catch (err: unknown) {
        return callback(err, false);
    }
});
passport.use(strategy);

//cors config - allow our react client to make api calls
app.use(cors({
    origin: process.env.CLIENT_DOMAIN,
    methods: 'GET,POST,PUT,DELETE,HEAD,OPTIONS',
    allowedHeaders: 'Content-Type'
}));

//swagger setup for api doc generation
const swaggerSpec = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Fitpal API',
            version: '1.0.0'
        }
    },
    apis: ['./dist/controllers/*.js'] //api methods with YAML comment location
};

const openApiSpecs = swaggerJSDoc(swaggerSpec);
app.use('/api/docs', swaggerUI.serve, swaggerUI.setup(openApiSpecs));

// map urls to appropriate controllers
app.use('/api/v1/exercises', exercises);
app.use('/api/v1/users', users);

// start server. use random port on render server w/4000 as fallback
const port = process.env.PORT || 4000;
app.listen(port, () => {
    // confirm server running
    console.log(`Express running on port `, port);
});

