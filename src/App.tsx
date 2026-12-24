import { BrowserRouter, NavLink, Route, Routes } from 'react-router'
import ContactSupport from './pages/ContactSupport.tsx'
import Faqs from './pages/Faqs.tsx'
import Home from './pages/Home.tsx'
import Tutorials from './pages/Tutorials.tsx'

const nav = [
  { to: '/', label: 'Getting Started', end: true },
  { to: '/tutorials', label: 'Tutorials' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact-support', label: 'Contact Support' },
]

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-black">
        <header className="sticky top-0 z-20 bg-black">
          <div className="container flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:py-4">
            <NavLink to="/" className="shrink-0 flex items-center">
              <img src="/pandag.svg" alt="PANDAG" className="block h-5 sm:h-7" />
              <span className="ml-1 h-2 w-px -translate-y-0.5 bg-[#6B48FF] sm:ml-1.5 sm:h-3 sm:-translate-y-[3px]" />
              <img src="/WIKI.png" alt="WIKI" className="ml-1 block h-[9px] w-auto -translate-y-0.5 sm:ml-[5px] sm:h-[13px] sm:-translate-y-[3px]" />
            </NavLink>
            <nav className="flex items-center justify-between text-xs leading-normal font-medium sm:justify-end sm:gap-5 sm:text-base sm:leading-[19px]">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `whitespace-nowrap sm:p-2.5 ${isActive ? 'text-[#6B48FF]' : 'text-[#CCC] hover:text-white'}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              {/* <button
                type="button"
                className="flex h-8 w-32 items-center justify-center rounded-full bg-[#6B48FF] text-white"
              >
                Get in Touch
              </button> */}
            </nav>
          </div>
        </header>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tutorials" element={<Tutorials />} />
          <Route path="/faqs" element={<Faqs />} />
          <Route path="/contact-support" element={<ContactSupport />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
