import {Pool} from "pg";
const g=globalThis as typeof globalThis & {synapsePool?:Pool};
if(!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing.");
export const pool=g.synapsePool??new Pool({connectionString:process.env.DATABASE_URL,max:8,idleTimeoutMillis:30000,connectionTimeoutMillis:10000});
if(process.env.NODE_ENV!=="production") g.synapsePool=pool;