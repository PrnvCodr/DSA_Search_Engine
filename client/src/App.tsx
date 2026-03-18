import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Home from './pages/Home';
import Whiteboard from './pages/Whiteboard';
import CodePad from './pages/CodePad';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/whiteboard" element={<Whiteboard />} />
          <Route path="/codepad" element={<CodePad />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
