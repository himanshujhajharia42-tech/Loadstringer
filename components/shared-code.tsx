"use client";
export default function SharedCode({title,source,language}:{title:string;source:string;language:string}){
 function download(){const blob=new Blob([source],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=title+"."+(language==="luau"?"luau":language==="lua"?"lua":"txt");a.click();URL.revokeObjectURL(url)}
 async function copy(){try{await navigator.clipboard.writeText(source);window.alert("Source copied.")}catch{window.alert("Clipboard access was blocked.")}}
 return <><div className="row" style={{marginTop:22}}><button className="btn primary" onClick={copy}>Copy source</button><button className="btn" onClick={download}>Download</button></div><pre className="share-pre">{source}</pre></>
}