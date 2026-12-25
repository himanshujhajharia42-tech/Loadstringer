import {betterAuth} from "better-auth";
import {nextCookies} from "better-auth/next-js";
import {Pool} from "pg";
const g=globalThis as typeof globalThis & {synapseAuthPool?:Pool};
const db=g.synapseAuthPool??new Pool({connectionString:process.env.DATABASE_URL,max:5,idleTimeoutMillis:30000});
if(process.env.NODE_ENV!=="production") g.synapseAuthPool=db;
if(!process.env.BETTER_AUTH_SECRET) throw new Error("BETTER_AUTH_SECRET is missing.");
export const auth=betterAuth({
  appName:"SYNAPSE",
  secret:process.env.BETTER_AUTH_SECRET,
  baseURL:process.env.BETTER_AUTH_URL,
  database:db,
  emailAndPassword:{enabled:true,minPasswordLength:8,maxPasswordLength:128},
  session:{cookieCache:{enabled:true,maxAge:300},expiresIn:60*60*24*30,updateAge:60*60*24},
  trustedOrigins:["http://localhost:3000"],
  plugins:[nextCookies()]
});