import Image from 'next/image'
import { BrandsConnectionTest } from '@/components/brands-connection-test'
import { ArrowDown, ArrowRight, ArrowUpRight, Gauge, ScanLine, Zap } from 'lucide-react'
import { Compare, Simulator, Discovery } from '@/components/lab-tools'
import { Header, Brand } from '@/components/lab-header'

export default function Home() {
  return <><Header/><main><section className="hero" id="baslangic"><Image className="heroPhoto" src="/images/ev-studio.png" alt="Dağ yolunda metalik gri bir elektrikli spor sedan" fill priority sizes="100vw"/><div className="shade"/><div className="wrap heroInner"><div className="heroCopy"><div className="kicker"><i/> ELEKTRİKLİ MOBİLİTE LABORATUVARI</div><h1>Elektriğin<br/><em>anatomisi.</em></h1><p>Elektrikli araçları verilerle keşfet. Modelleri karşılaştır,<br className="wide"/> menzilini simüle et ve farkı gör.</p><div className="actions"><a className="cta" href="#karsilastir">Araçları karşılaştır <ArrowUpRight size={17}/></a><a className="cta outline" href="#simulator"><Gauge size={17}/> Menzil simülatörü</a></div></div><div className="heroFoot"><a href="#karsilastir"><ArrowDown size={13}/> AŞAĞI KAYDIR</a><span><ScanLine size={14}/> EV-LAB STÜDYO &nbsp; / &nbsp; FIG. 01</span></div></div></section><div className="indexStrip"><div className="wrap stripInner"><span><Zap size={14}/> LAB DİZİNİ</span><a href="#karsilastir"><b>01</b> Karşılaştırma</a><a href="#simulator"><b>02</b> Menzil simülatörü</a><a href="#kesfet"><b>03</b> Keşif</a><i/></div></div><Compare/><Simulator/><Discovery/><BrandsConnectionTest/></main><footer><div className="wrap footerInner"><Brand/><small>Elektrikli mobilite laboratuvarı</small><a href="#baslangic">Başa dön <ArrowRight size={15}/></a></div></footer></>
}
