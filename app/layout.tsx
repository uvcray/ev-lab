import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'
export const metadata:Metadata={title:'EV-LAB | Elektrikli Mobilite Laboratuvarı',description:'Elektrikli araçları temsili verilerle karşılaştır, sürüş koşullarına göre menzilini tahmin et ve elektrikli dünyayı keşfet.'}
export const viewport:Viewport={colorScheme:'dark',themeColor:'#0c0d0d'}
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="tr" className="dark"><body>{children}{process.env.NODE_ENV==='production'&&<Analytics/>}</body></html>}
