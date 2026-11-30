import mongoose, {Schema} from "mongoose";
import passportLocalMongoose from "passport-local-mongoose";

//create schema without interface due to passport limitations
const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        minLength: 6
    },
    password: {
        type: String,
        trim: true,
        minLength: 8
        //password is not required 
        //passport FIRST creates user, then adds hashed password
        //it is a 2-step process
        //having the minLength makes them create one without it being required
    }
});

//make schema extend (or "plugin"/inherit) passportLocalMongoose
// => tells passport this model handles authentication
userSchema.plugin(passportLocalMongoose.default);

//make public
export default mongoose.model('User', userSchema) as any;