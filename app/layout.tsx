import type {Metadata} from "next"; import "./globals.css";
export const metadata:Metadata={title:"SYNAPSE | Source Studio",description:"A focused Lua and Luau source editor and sharing library.",applicationName:"SYNAPSE"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}