// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import '../node_modules/@fortawesome/fontawesome-free/css/all.min.css';
import AnimalList from './Components/AnimalList';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/animals" element={<AnimalList />} />
      </Routes>
    </Router>
  );
}
