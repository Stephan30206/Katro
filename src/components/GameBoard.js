import { motion } from 'framer-motion';
import Hole from './Hole';
import { useKatroGame } from '../hooks/useKatroGame';

const GameBoard = () => {
    const { gameState, playMove, resetGame } = useKatroGame();
    const { board, currentPlayer, scores, gameOver, winner, isAnimating, animatingHole } = gameState;

    const isHumanTurn = currentPlayer === 'HUMAN';

    const computerBackRow = [15, 14, 13, 12];
    const computerFrontRow = [11, 10, 9, 8];
    const humanFrontRow = [0, 1, 2, 3];
    const humanBackRow = [4, 5, 6, 7];

    const renderRow = (indices, zone, rowType) => (
        <div className={`row ${rowType}-row ${zone}-${rowType}`}>
            {indices.map((holeIndex) => {
                const isPlayable = isHumanTurn && zone === 'human' &&
                    board[holeIndex] > 0 && !isAnimating;

                return (
                    <Hole
                        key={`${zone}-${rowType}-${holeIndex}`}
                        seeds={board[holeIndex]}
                        index={holeIndex}
                        onClick={() => playMove(holeIndex)}
                        isClickable={isPlayable}
                        isHighlighted={isPlayable}
                        isAnimating={animatingHole === holeIndex}
                        zone={zone}
                    />
                );
            })}
        </div>
    );

    return (
        <div className="game-container">
            {/* Modal Game Over */}
            {gameOver && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="game-over-modal"
                >
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="modal-content"
                    >
                        <h2>{winner === 'HUMAN' ? '🎉 Victoire !' : '🤖 L\'IA gagne !'}</h2>
                        <div className="scores">
                            <div className="score">
                                <span>Vous:</span>
                                <span className="score-value">{scores.human}</span>
                            </div>
                            <div className="score">
                                <span>IA:</span>
                                <span className="score-value">{scores.computer}</span>
                            </div>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={resetGame}
                            className="new-game-btn"
                        >
                            Nouvelle Partie
                        </motion.button>
                    </motion.div>
                </motion.div>
            )}

            {/* Plateau */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="board"
            >
                {/* Zone ordinateur */}
                <div className="player-zone computer-zone">
                    <div className="player-label">
                        <span className={`player-name ${currentPlayer === 'COMPUTER' ? 'active' : ''}`}>
                            Ordinateur
                        </span>
                        <span className="player-score">{scores.computer}</span>
                    </div>
                    {renderRow(computerBackRow, 'computer', 'back')}
                    {renderRow(computerFrontRow, 'computer', 'front')}
                </div>

                {/* Séparateur central */}
                <div className="board-separator">
                    <div className="center-indicator">K</div>
                </div>

                {/* Zone humain */}
                <div className="player-zone human-zone">
                    {renderRow(humanFrontRow, 'human', 'front')}
                    {renderRow(humanBackRow, 'human', 'back')}
                    <div className="player-label">
                        <span className={`player-name ${currentPlayer === 'HUMAN' ? 'active' : ''}`}>
                            Vous
                        </span>
                        <span className="player-score">{scores.human}</span>
                    </div>
                </div>
            </motion.div>

            {isAnimating && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="animation-indicator"
                >
                    <p>Distribution en cours... </p>
                </motion.div>
            )}
        </div>
    );
};

export default GameBoard;