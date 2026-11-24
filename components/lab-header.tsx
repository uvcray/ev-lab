'use client'
import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
export function Brand(){return <a className="brand" href="#baslangic" aria-label="EV-LAB ana sayfa"><svg width="31" height="28" viewBox="0 0 34 28" fill="currentColor" aria-hidden="true"><path d="M11 2h9L9 26H0zM24 2h9L22 26h-9z"/></svg>EV-LAB</a>}
const links=[['Ana sayfa','baslangic'],['Karşılaştır','karsilastir'],['Simülatör','simulator'],['Keşfet','kesfet']]
export function Header(){const [open,set]=useState(false);return <header><div className="wrap headerInner"><Brand/><nav className={open?'opened':''} id="mainnav" aria-label="Ana menü">{links.map(([n,id])=><a key={id} href={'#'+id} onClick={()=>set(false)}>{n}</a>)}</nav><a className="headerCta" href="#karsilastir">Laboratuvara gir <ArrowUpRight size={15}/></a><button className="menu" onClick={()=>set(!open)} aria-label={open?'Menüyü kapat':'Menüyü aç'} aria-expanded={open} aria-controls="mainnav">{open?<X/>:<Menu/>}</button></div></header>}
