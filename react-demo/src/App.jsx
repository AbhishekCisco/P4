import { NavLink, Route, Routes } from 'react-router-dom';
import About from './components/About.jsx';
import EmployeeDetails from './components/EmployeeDetails.jsx';
import Employees from './components/Employees.jsx';
import Home from './components/Home.jsx';
import ApiPage from './pages/ApiPage.jsx';
import CommunicationPage from './pages/CommunicationPage.jsx';
import EffectsPage from './pages/EffectsPage.jsx';
import FormsPage from './pages/FormsPage.jsx';
import JavaScriptBasics from './pages/JavaScriptBasics.jsx';
import RoutingPage from './pages/RoutingPage.jsx';
import StateEventsPage from './pages/StateEventsPage.jsx';

const lessons = [
  { to: '/', label: 'Overview', number: '00', end: true },
  { to: '/about', label: 'React concepts', number: '01' },
  { to: '/javascript', label: 'JavaScript essentials', number: '02' },
  { to: '/components', label: 'Components and props', number: '03' },
  { to: '/state', label: 'State and events', number: '04' },
  { to: '/forms', label: 'Controlled forms', number: '05' },
  { to: '/effects', label: 'Effects and cleanup', number: '06' },
  { to: '/api', label: 'REST API clients', number: '07' },
  { to: '/routing', label: 'Client-side routing', number: '08' },
  { to: '/communication', label: 'Parent and child', number: '09' },
];

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="React Fieldnotes home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span>React <strong>Fieldnotes</strong></span>
        </NavLink>

        <div className="sidebar-label">LEARNING PATH</div>
        <nav className="lesson-nav" aria-label="React lessons">
          {lessons.map((lesson) => (
            <NavLink
              key={lesson.to}
              to={lesson.to}
              end={lesson.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <span className="nav-number">{lesson.number}</span>
              <span>{lesson.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-note">
          <span className="status-dot" />
          <div><strong>Practice workspace</strong><span>React 19 · Vite</span></div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <span>FRONTEND / REACT BASICS</span>
          <a href="https://react.dev/learn" target="_blank" rel="noreferrer">
            React learning docs <span aria-hidden="true">↗</span>
          </a>
        </header>

        <main className="lesson-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/javascript" element={<JavaScriptBasics />} />
            <Route path="/components" element={<Employees />} />
            <Route path="/employees/:employeeId" element={<EmployeeDetails />} />
            <Route path="/state" element={<StateEventsPage />} />
            <Route path="/forms" element={<FormsPage />} />
            <Route path="/effects" element={<EffectsPage />} />
            <Route path="/api" element={<ApiPage />} />
            <Route path="/routing" element={<RoutingPage />} />
            <Route path="/communication" element={<CommunicationPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <section className="lesson-intro">
      <p className="eyebrow">404 / ROUTE NOT FOUND</p>
      <h1>This page is not in the lesson path.</h1>
      <NavLink className="text-link" to="/">Return to overview</NavLink>
    </section>
  );
}

export default App;
