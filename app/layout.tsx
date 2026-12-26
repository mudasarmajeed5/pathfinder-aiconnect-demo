import type {Metadata} from 'next';
import './globals.css';
export const metadata: Metadata={title:'Pathfinder | Learn with direction',description:'Fictional course catalog and AI Connect integration demonstration'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
