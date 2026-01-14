import GameBoard from './components/GameBoard';
import './App.css';

function App() {
    return (
        <div className="app">
            <header className="app-header">
                <h1>Katro</h1>
            </header>

            <main className="app-main">
                <GameBoard />
            </main>
        </div>
    );
}

export default App;