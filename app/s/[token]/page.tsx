import {createHash} from "node:crypto";
import {notFound} from "next/navigation";
import {pool} from "@/lib/db";
import SharedCode from "@/components/shared-code";
export const dynamic="force-dynamic";export const runtime="nodejs";
export default async function SharedPage({params}:{params:Promise<{token:string}>}){
 const {token}=await params;if(!/^[A-Za-z0-9_-]{30,80}$/.test(token))notFound();
 const hash=createHash("sha256").update(token).digest("hex");
 const {rows}=await pool.query("SELECT s.title,s.description,s.source,s.language FROM script_shares sh JOIN scripts s ON s.id=sh.script_id WHERE sh.token_hash=$1 AND sh.revoked_at IS NULL AND (sh.expires_at IS NULL OR sh.expires_at>now()) AND s.visibility<>'private' LIMIT 1",[hash]);
 if(!rows[0])notFound();const s=rows[0];
 return <main className="shell"><header className="nav"><a className="brand" href="/"><span className="mark">S</span>SYNAPSE</a><span className="pill">READ ONLY SHARE</span></header><section className="main"><div className="eyebrow">SHARED SOURCE FILE</div><h1 className="heading">{s.title}</h1><p className="sub">{s.description||"No description provided."} · {String(s.language).toUpperCase()}</p><SharedCode title={s.title} source={s.source} language={s.language}/><div className="notice">This page displays source as text only. It does not run or load code in a game client.</div></section></main>
}