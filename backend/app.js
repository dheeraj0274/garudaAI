import express from 'express'
import authRoutes from './Routes/authRoutes.js'
import chatRoutes from './Routes/chatRoutes.js'
import passport from 'passport'
import cookieParser from 'cookie-parser';
import configurePassport from './utils/passport.js';
import settingRoutes from './Routes/settingRoutes.js'
import cors from 'cors'
const app = express();
app.set("trust proxy", 1);


app.use(express.json());
const coreOptions={
    origin:["https://garuda-ai-one.vercel.app", "https://api.garuda.help","http://localhost:5173",'https://www.garuda.help' ,"http://localhost:5174", 'https://garuda.help'],
    credentials:true
   
}

app.use(cors(coreOptions));
app.use(cookieParser());

configurePassport();

app.use(passport.initialize());



app.get('/',(req,res)=>{
    res.send('hi');
})

app.use('/chat',chatRoutes)
app.use('/api/auth',authRoutes);
app.use('/api',settingRoutes)







export default app;