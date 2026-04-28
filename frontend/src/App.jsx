import { Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import SearchResultsPage from './pages/SearchResultsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import ComparePage from './pages/ComparePage'
import AgentPage from './pages/AgentPage'

function App() {
  const [compareList, setCompareList] = useState([]);

  const addToCompare = (product) => {
    setCompareList(prev => {
      if (prev.find(p => p._id === product._id)) return prev;
      if (prev.length >= 4) return prev;
      return [...prev, product];
    });
  };

  const removeFromCompare = (productId) => {
    setCompareList(prev => prev.filter(p => p._id !== productId));
  };

  const clearCompare = () => setCompareList([]);

  return (
    <>
      <Navbar compareCount={compareList.length} />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={
            <SearchResultsPage addToCompare={addToCompare} compareList={compareList} />
          } />
          <Route path="/product/:id" element={
            <ProductDetailPage addToCompare={addToCompare} compareList={compareList} />
          } />
          <Route path="/compare" element={
            <ComparePage
              compareList={compareList}
              removeFromCompare={removeFromCompare}
              clearCompare={clearCompare}
            />
          } />
          <Route path="/agent" element={<AgentPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default App
