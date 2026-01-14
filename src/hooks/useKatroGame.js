import { useState, useCallback, useEffect } from 'react';
import {
    createInitialState,
    getNextHole,
    canCaptureAt,
    getOppositeHole
} from '../utils/gameLogic';

const ANIMATION_DELAY = 600;

export const useKatroGame = () => {
    const [gameState, setGameState] = useState(createInitialState());

    const resetGame = useCallback(() => {
        setGameState(createInitialState());
    }, []);

    const playMove = useCallback(async (startHole) => {
        if (gameState.isAnimating || gameState.gameOver || gameState.board[startHole] === 0) {
            return;
        }

        setGameState(prev => ({ ...prev, isAnimating: true }));

        const newBoard = [...gameState.board];
        const player = gameState.currentPlayer;
        let currentHole = startHole;
        let grainsToDistribute = newBoard[startHole];

        // Vider le trou de départ
        newBoard[startHole] = 0;
        setGameState(prev => ({ ...prev, board: [...newBoard], animatingHole: startHole }));
        await new Promise(resolve => setTimeout(resolve, ANIMATION_DELAY));

        // Boucle principale : distribution et continuation
        while (grainsToDistribute > 0) {
            // Distribution grain par grain
            while (grainsToDistribute > 0) {
                currentHole = getNextHole(currentHole, player);
                newBoard[currentHole]++;
                grainsToDistribute--;

                // Montrer l'animation du grain ajouté
                setGameState(prev => ({ ...prev, board: [...newBoard], animatingHole: currentHole }));
                await new Promise(resolve => setTimeout(resolve, ANIMATION_DELAY));
            }

            // RÈGLE IMPORTANTE : Le trou doit avoir AU MOINS 2 grains pour capturer
            // (1 grain = le grain qu'on vient de poser, donc le trou était vide avant)
            const hadGrainsBeforeDistribution = newBoard[currentHole] >= 2;

            // Vérifier capture après distribution
            if (hadGrainsBeforeDistribution && canCaptureAt(currentHole, newBoard, player)) {
                const oppositeHole = getOppositeHole(currentHole, newBoard, player);
                const capturedGrains = newBoard[oppositeHole];

                // Animation de la capture
                setGameState(prev => ({ ...prev, animatingHole: oppositeHole }));
                await new Promise(resolve => setTimeout(resolve, ANIMATION_DELAY));

                // Transférer les grains capturés
                newBoard[currentHole] += capturedGrains;
                newBoard[oppositeHole] = 0;

                setGameState(prev => ({ ...prev, board: [...newBoard], animatingHole: currentHole }));
                await new Promise(resolve => setTimeout(resolve, ANIMATION_DELAY));

                // Continuer avec tous les grains du trou actuel
                grainsToDistribute = newBoard[currentHole];
                newBoard[currentHole] = 0;

                setGameState(prev => ({ ...prev, board: [...newBoard], animatingHole: currentHole }));
                await new Promise(resolve => setTimeout(resolve, ANIMATION_DELAY));

                continue;
            }

            // Si le trou a plus de 1 grain, continuer la distribution
            if (newBoard[currentHole] > 1) {
                grainsToDistribute = newBoard[currentHole];
                newBoard[currentHole] = 0;

                setGameState(prev => ({ ...prev, board: [...newBoard], animatingHole: currentHole }));
                await new Promise(resolve => setTimeout(resolve, ANIMATION_DELAY));

                continue;
            }

            // Fin du tour
            break;
        }

        // Calculer les scores
        const humanPieces = newBoard.slice(0, 8).reduce((a, b) => a + b, 0);
        const computerPieces = newBoard.slice(8, 16).reduce((a, b) => a + b, 0);

        const newGameOver = humanPieces === 0 || computerPieces === 0;
        const newWinner = humanPieces === 0 ? 'COMPUTER' : computerPieces === 0 ? 'HUMAN' : null;

        setGameState(prev => ({
            ...prev,
            board: newBoard,
            scores: {
                human: humanPieces,
                computer: computerPieces
            },
            currentPlayer: newGameOver ? prev.currentPlayer :
                (prev.currentPlayer === 'HUMAN' ? 'COMPUTER' : 'HUMAN'),
            gameOver: newGameOver,
            winner: newWinner,
            isAnimating: false,
            animatingHole: -1
        }));

    }, [gameState]);

    // IA
    useEffect(() => {
        if (gameState.currentPlayer === 'COMPUTER' && !gameState.isAnimating && !gameState.gameOver) {
            const timeoutId = setTimeout(() => {
                const computerHoles = [8, 9, 10, 11, 12, 13, 14, 15];
                const validMoves = computerHoles.filter(hole => gameState.board[hole] > 0);

                if (validMoves.length > 0) {
                    const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
                    playMove(randomMove);
                }
            }, 1000);

            return () => clearTimeout(timeoutId);
        }
    }, [gameState.currentPlayer, gameState.isAnimating, gameState.gameOver, playMove, gameState.board]);

    return {
        gameState,
        playMove,
        resetGame
    };
};