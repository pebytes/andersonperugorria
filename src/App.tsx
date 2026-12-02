import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Painel } from './components/Painel'
import { Sistemas } from './components/Sistemas'
import { Clientes } from './components/Clientes'
import { Trabalho } from './components/Trabalho'
import { Sobre } from './components/Sobre'
import { Contato } from './components/Contato'
import { Footer } from './components/Footer'

export default function App() {
  return (
    <div className="min-h-screen bg-[#08090d] text-white antialiased">
      <Navbar />
      <main>
        <Hero />
        <Painel />
        <Sistemas />
        <Clientes />
        <Trabalho />
        <Sobre />
        <Contato />
      </main>
      <Footer />
    </div>
  )
}
