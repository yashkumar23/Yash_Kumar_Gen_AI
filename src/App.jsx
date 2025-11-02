
import React, { Suspense, useRef, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { motion } from 'framer-motion';
import { FaGithub } from 'react-icons/fa';

const NEON = '#00ff9f';

function GridFloor() {
  return (
    <mesh rotation-x={-Math.PI/2} position={[0,-1.8,0]}>
      <planeGeometry args={[60,60]} />
      <meshStandardMaterial color={'#060606'} metalness={0.2} roughness={0.9} />
    </mesh>
  )
}

function OrbitRings({ t }) {
  return (
    <group rotation={[0, t*0.2, 0]}>
      {[0,1.2,2.4].map((r,i) => (
        <mesh key={i} rotation={[Math.PI/2,0,0]}>
          <ringGeometry args={[1 + i*0.6, 1.06 + i*0.6, 64]} />
          <meshBasicMaterial emissive={NEON} toneMapped={false} transparent opacity={0.25 - i*0.06} />
        </mesh>
      ))}
    </group>
  )
}

function Particles({ count=120 }){
  const ref = useRef();
  useFrame(({clock})=>{
    const t = clock.getElapsedTime()*0.2;
    if(ref.current) ref.current.rotation.y = t*0.3;
  });
  const positions = new Float32Array(count*3);
  for(let i=0;i<count;i++){
    const theta = Math.random()*Math.PI*2;
    const r = 2.8 + Math.random()*6;
    const y = -0.4 + Math.random()*3;
    positions[i*3+0] = Math.cos(theta)*r;
    positions[i*3+1] = y;
    positions[i*3+2] = Math.sin(theta)*r;
  }
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attachObject={['attributes','position']} array={positions} count={positions.length/3} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.03} sizeAttenuation transparent opacity={0.75} color={NEON} />
    </points>
  )
}

function NeonCore({ launch }){
  const ref = useRef();
  useFrame(({clock})=>{
    const t = clock.getElapsedTime();
    ref.current.rotation.y = t*0.6;
    ref.current.position.y = Math.sin(t*0.6)*0.06;
    const pulse = 1 + Math.sin(t*3)*(launch?0.07:0.035);
    ref.current.scale.set(pulse,pulse,pulse);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1,64,64]} />
      <meshStandardMaterial emissive={NEON} emissiveIntensity={0.9} metalness={0.2} roughness={0.1} transparent opacity={0.98} />
    </mesh>
  )
}

function NeonAIHero({ height=450 }){
  const [launch,setLaunch] = useState(true);
  useEffect(()=>{ const t=setTimeout(()=>setLaunch(false),1600); return ()=>clearTimeout(t) },[]);
  return (
    <div className="w-full rounded-2xl overflow-hidden" style={{height}}>
      <Canvas camera={{position:[0,0,6], fov:45}}>
        <ambientLight intensity={0.12} />
        <pointLight position={[0,2.5,5]} intensity={launch?2.0:1.2} color={NEON} />
        <pointLight position={[-3,1,2]} intensity={0.25} color={'#00ff99'} />
        <directionalLight position={[5,5,5]} intensity={0.2} />
        <Suspense fallback={null}>
          <Particles count={140} />
          <group position={[0,0,0]}>
            <NeonCore launch={launch} />
            <OrbitRings t={launch?0.5:1.5} />
          </group>
          <GridFloor />
          <Stars radius={100} depth={50} count={200} factor={4} saturation={0} fade speed={0.2} />
        </Suspense>
        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.08} />
      </Canvas>
      <div className="absolute left-1/2 transform -translate-x-1/2 top-[12%] text-center pointer-events-none w-full">
        <h2 className="text-2xl md:text-4xl font-extrabold" style={{color:NEON, textShadow:`0 0 18px ${NEON}`}}>Building the future with Generative AI.</h2>
      </div>
    </div>
  )
}

function Header(){
  return (
    <header className="max-w-6xl mx-auto p-4 md:p-6 flex items-center justify-between z-20 relative">
      <Link to="/" className="flex items-center gap-3">
        <div className="rounded-full flex items-center justify-center border border-green-400 w-12 h-12 bg-black/40"><span style={{color:NEON,fontWeight:700}}>GAI</span></div>
        <div>
          <h1 className="text-lg font-semibold" style={{color:NEON}}>Yash Kumar Gen AI</h1>
          <p className="text-xs text-gray-300">Building the future with Generative AI.</p>
        </div>
      </Link>
      <nav className="hidden md:flex items-center gap-6 text-sm">
        {['projects','services','about','contact'].map(r=>(<Link key={r} to={`/${r}`} className="hover:text-green-400 transition-colors">{r.charAt(0).toUpperCase()+r.slice(1)}</Link>))}
        <Link to="/purchase" className="px-3 py-2 rounded-lg border border-green-500 text-sm hover:bg-green-500/10" style={{color:NEON}}>Hire / Purchase</Link>
      </nav>
    </header>
  )
}

function Footer(){
  return (
    <footer className="max-w-6xl mx-auto p-6 text-sm text-gray-400 flex justify-between items-center border-t border-white/10">
      <div>© {new Date().getFullYear()} Yash Kumar — Gen AI</div>
      <div className="flex gap-4">
        <a href="https://github.com/yashkumar23" target="_blank" rel="noopener" className="hover:text-green-400"><FaGithub className="text-xl" /></a>
      </div>
    </footer>
  )
}

// Hire Me Modal
function HireMeModal({ open, setOpen }){
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({name:'', email:'', message:''});
  useEffect(()=>{ if(sent){ const t=setTimeout(()=>{ setOpen(false); setSent(false); setForm({name:'',email:'',message:''}) },1500); return ()=>clearTimeout(t) } },[sent]);
  if(!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <motion.div initial={{scale:0.95, opacity:0}} animate={{scale:1, opacity:1}} className="bg-black/50 border border-green-800 rounded-2xl p-6 w-full max-w-lg backdrop-blur-md">
        <h4 className="text-lg font-semibold" style={{color:NEON}}>Hire Me</h4>
        <p className="text-sm text-gray-300 mt-2">Reach out for collaborations, consulting, or AI-driven solutions.</p>
        <div className="mt-4 grid grid-cols-1 gap-3">
          <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="p-3 rounded-md bg-black/40 border border-white/6" placeholder="Your name" />
          <input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="p-3 rounded-md bg-black/40 border border-white/6" placeholder="Email" />
          <textarea value={form.message} onChange={e=>setForm({...form,message:e.target.value})} className="p-3 rounded-md bg-black/40 border border-white/6" placeholder="Message" />
          <div className="flex justify-end items-center gap-3">
            <button onClick={()=>setOpen(false)} className="px-4 py-2 rounded-md border" style={{color:NEON}}>Cancel</button>
            <button onClick={()=>{ setSent(true); /* placeholder: send via Formspree/EmailJS or serverless function */ }} className="px-4 py-2 rounded-md" style={{color:NEON, border:`1px solid ${NEON}`}}>{sent? 'Sent ✓' : 'Send Message'}</button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

function Home({ onOpenHire }){
  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6 relative">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center my-6">
        <div className="order-2 md:order-1">
          <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">Creative systems + practical AI <span className="block text-green-400" style={{color:NEON}}>Generative product design, prompt engineering, model pipelines</span></h2>
          <p className="mt-4 text-gray-300 max-w-xl">I help startups and creators ship AI-first features, visual products and automation. From prototyping to production — I bring design and engineering together.</p>
          <div className="flex gap-3 mt-6">
            <Link to="/purchase" className="px-4 py-3 rounded-lg border border-green-500 font-medium hover:bg-green-500/10" style={{color:NEON}}>Purchase Services</Link>
            <Link to="/projects" className="px-4 py-3 rounded-lg bg-white/5 text-sm flex items-center hover:bg-green-500/10" style={{border:`1px solid ${NEON}`}}>See projects</Link>
          </div>
          <div className="mt-8">
            <div className="bg-black/40 border border-green-800 rounded-2xl p-4 inline-flex items-center gap-4">
              <div>
                <div style={{color:NEON, fontWeight:700}}>Want something custom?</div>
                <div className="text-xs text-gray-300">Let’s build it together.</div>
              </div>
              <button onClick={onOpenHire} className="ml-4 px-4 py-2 rounded-md" style={{color:NEON, border:`1px solid ${NEON}`}}>Hire Me</button>
            </div>
          </div>
        </div>
        <div className="order-1 md:order-2">
          <NeonAIHero height={450} />
        </div>
      </div>
    </main>
  )
}

function Projects(){ return (<main className="max-w-6xl mx-auto p-4 md:p-6"><h3 style={{color:NEON}}>Selected Projects</h3></main>) }
function Services(){ return (<main className="max-w-6xl mx-auto p-4 md:p-6"><h3 style={{color:NEON}}>Services</h3></main>) }
function About(){ return (<main className="max-w-6xl mx-auto p-4 md:p-6"><h3 style={{color:NEON}}>About</h3></main>) }
function Contact(){ return (<main className="max-w-6xl mx-auto p-4 md:p-6"><h3 style={{color:NEON}}>Contact</h3></main>) }
function Purchase(){ return (<main className="max-w-6xl mx-auto p-4 md:p-6"><h3 style={{color:NEON}}>Purchase</h3></main>) }

export default function App(){
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#050505] text-white antialiased flex flex-col">
      <BrowserRouter>
        <Header />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Home onOpenHire={()=>setOpen(true)}/>}></Route>
            <Route path="/projects" element={<Projects/>}></Route>
            <Route path="/services" element={<Services/>}></Route>
            <Route path="/about" element={<About/>}></Route>
            <Route path="/contact" element={<Contact/>}></Route>
            <Route path="/purchase" element={<Purchase/>}></Route>
          </Routes>
        </div>
        <Footer />
        <HireMeModal open={open} setOpen={setOpen} />
      </BrowserRouter>
    </div>
  )
}
