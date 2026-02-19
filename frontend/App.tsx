
import React, { useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ADHDScreening from './components/ADHDScreening';
import NystagmusDetection from './components/NystagmusDetection';
import StressAnalysis from './components/StressAnalysis';
import Reports from './components/Reports';
import NeuralBackground from './components/Visuals/NeuralBackground';
import { ScreeningResult } from './api';

export enum Page {
  DASHBOARD = 'Dashboard',
  ADHD = 'ADHD Detection',
  STRESS = 'Stress Analysis',
  NYSTAGMUS = 'Nystagmus Detection',
  REPORTS = 'Clinical Reports'
}

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>(Page.DASHBOARD);
  const [screeningResult, setScreeningResult] = useState<ScreeningResult | null>(null);

  const renderContent = () => {
    switch (activePage) {
      case Page.DASHBOARD:
        return (
          <Dashboard
            onScreeningRequested={(page) => setActivePage(page)}
            screeningResult={screeningResult}
            setScreeningResult={setScreeningResult}
          />
        );
      case Page.ADHD:
        return <ADHDScreening onReportClick={() => setActivePage(Page.REPORTS)} screeningResult={screeningResult} />;
      case Page.STRESS:
        return <StressAnalysis onReportClick={() => setActivePage(Page.REPORTS)} screeningResult={screeningResult} />;
      case Page.NYSTAGMUS:
        return <NystagmusDetection onReportClick={() => setActivePage(Page.REPORTS)} />;
      case Page.REPORTS:
        return <Reports />;
      default:
        return <Dashboard onScreeningRequested={setActivePage} screeningResult={screeningResult} setScreeningResult={setScreeningResult} />;
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-hidden medical-grid">
      {/* Background visual layers */}
      <NeuralBackground />
      
      <div className="relative z-10 flex flex-col h-screen">
        <Header activePage={activePage} />
        
        <div className="flex flex-1 overflow-hidden">
          <Sidebar 
            activePage={activePage} 
            setActivePage={setActivePage} 
          />
          
          <main className="flex-1 overflow-y-auto p-6 lg:p-8">
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  );
};

export default App;
