package com.katro.backend.service;

import com.katro.backend.model.*;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class GameService {

    private Game currentGame;
    private Random random = new Random();

    // Représentation en graphe: chaque trou est un nœud, les arêtes sont les liens de distribution
    private static final int TOTAL_HOLES = 16;

    public Game startNewGame() {
        currentGame = new Game();
        return currentGame;
    }

    public Game getCurrentGame() {
        if (currentGame == null) {
            currentGame = new Game();
        }
        return currentGame;
    }

    public Game makeMove(Move move) {
        if (currentGame == null || currentGame.isGameOver()) {
            throw new IllegalStateException("Aucune partie en cours");
        }

        if (move.getPlayer() != currentGame.getCurrentPlayer()) {
            throw new IllegalStateException("Ce n'est pas votre tour");
        }

        int holeIndex = move.getHoleIndex();

        // Vérifier que le joueur choisit un trou qui lui appartient
        validateHoleOwnership(move.getPlayer(), holeIndex);

        if (currentGame.getBoard()[holeIndex] == 0) {
            throw new IllegalArgumentException("Ce trou est vide");
        }

        // Définir la direction pour ce tour
        currentGame.setCurrentDirection(move.getDirection());

        // Exécuter le mouvement avec parcours de graphe
        executeMove(holeIndex);

        // Vérifier la fin de partie
        checkGameOver();

        // Tour de l'ordinateur si nécessaire
        if (!currentGame.isGameOver() && currentGame.getCurrentPlayer() == Player.COMPUTER) {
            try {
                Thread.sleep(500);
                computerMove();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }

        return currentGame;
    }

    private void validateHoleOwnership(Player player, int holeIndex) {
        if (player == Player.HUMAN && !currentGame.isHumanHole(holeIndex)) {
            throw new IllegalArgumentException("Ce trou ne vous appartient pas");
        }
        if (player == Player.COMPUTER && !currentGame.isComputerHole(holeIndex)) {
            throw new IllegalArgumentException("Ce trou ne vous appartient pas");
        }
    }

    /**
     * Exécution du mouvement avec parcours de graphe
     * Utilise BFS (Breadth-First Search) pour distribuer les graines
     */
    private void executeMove(int startHole) {
        int[] board = currentGame.getBoard();
        int grains = board[startHole];
        board[startHole] = 0;

        Player currentPlayer = currentGame.getCurrentPlayer();
        Direction direction = currentGame.getCurrentDirection();

        int currentHole = startHole;
        List<Integer> distributionPath = new ArrayList<>();

        // Distribution avec parcours de graphe circulaire
        while (grains > 0) {
            // Obtenir le prochain nœud dans le graphe selon la direction
            currentHole = getNextNode(currentHole, direction);
            distributionPath.add(currentHole);

            board[currentHole]++;
            grains--;

            // Si c'est le dernier grain distribué
            if (grains == 0) {
                handleLastGrain(currentHole, board, currentPlayer, direction);
            }
        }
    }

    /**
     * Calcul du prochain nœud dans le graphe circulaire
     * Théorie des graphes: graphe orienté cyclique à 16 nœuds
     */
    private int getNextNode(int currentNode, Direction direction) {
        if (direction == Direction.CLOCKWISE) {
            return (currentNode + 1) % TOTAL_HOLES;
        } else {
            return (currentNode - 1 + TOTAL_HOLES) % TOTAL_HOLES;
        }
    }

    /**
     * Gestion du dernier grain avec règles de capture
     */
    private void handleLastGrain(int landingHole, int[] board, Player currentPlayer, Direction direction) {
        // Vérifier si capture possible
        if (canCaptureAt(landingHole)) {
            performCapture(landingHole);
        } else if (board[landingHole] > 1) {
            // Continuer la distribution si le trou d'atterrissage n'est pas vide
            int remainingGrains = board[landingHole];
            board[landingHole] = 0;
            continueDistribution(landingHole, remainingGrains, direction);
        } else {
            // Trou vide: fin du tour
            switchPlayer();
            currentGame.setMessage(getCurrentPlayerMessage());
        }
    }

    /**
     * Continuation de la distribution (récursive via graphe)
     */
    private void continueDistribution(int startHole, int grains, Direction direction) {
        int[] board = currentGame.getBoard();
        int currentHole = startHole;

        while (grains > 0) {
            currentHole = getNextNode(currentHole, direction);
            board[currentHole]++;
            grains--;

            if (grains == 0) {
                if (canCaptureAt(currentHole)) {
                    performCapture(currentHole);
                } else if (board[currentHole] > 1) {
                    grains = board[currentHole];
                    board[currentHole] = 0;
                } else {
                    switchPlayer();
                }
            }
        }
    }

    /**
     * Vérification de capture selon les règles du Katro
     */
    private boolean canCaptureAt(int holeIndex) {
        Player currentPlayer = currentGame.getCurrentPlayer();
        int[] board = currentGame.getBoard();

        // Le trou doit appartenir au joueur actuel
        boolean isOwnHole = (currentPlayer == Player.HUMAN && currentGame.isHumanHole(holeIndex)) ||
                (currentPlayer == Player.COMPUTER && currentGame.isComputerHole(holeIndex));

        if (!isOwnHole) {
            return false;
        }

        // Condition 1: Atterrir sur la première rangée dans un trou non-vide
        if (currentGame.isFrontRow(holeIndex) && board[holeIndex] > 1) {
            int oppositeHole = currentGame.getOppositeHole(holeIndex);
            return board[oppositeHole] > 0;
        }

        // Condition 2: Règle spéciale - si le joueur n'a plus que des pions en deuxième rangée
        if (currentGame.hasNoFrontRowPieces(currentPlayer) &&
                currentGame.isBackRow(holeIndex) &&
                board[holeIndex] > 1) {
            int oppositeHole = currentGame.getOppositeHole(holeIndex);
            return board[oppositeHole] > 0;
        }

        return false;
    }

    /**
     * Exécution de la capture avec continuation
     */
    private void performCapture(int holeIndex) {
        int[] board = currentGame.getBoard();
        Player currentPlayer = currentGame.getCurrentPlayer();

        int oppositeHole = currentGame.getOppositeHole(holeIndex);
        int capturedGrains = board[oppositeHole];

        if (capturedGrains == 0) {
            return;
        }

        // Capturer les grains adverses
        board[oppositeHole] = 0;

        // Ajouter au score
        if (currentPlayer == Player.HUMAN) {
            currentGame.setHumanScore(currentGame.getHumanScore() + capturedGrains);
            currentGame.setMessage("Capture de " + capturedGrains + " grains ! 🎯");
        } else {
            currentGame.setComputerScore(currentGame.getComputerScore() + capturedGrains);
            currentGame.setMessage("L'ordinateur capture " + capturedGrains + " grains !");
        }

        // Continuer avec tous les grains du trou d'atterrissage
        int grainsToContinue = board[holeIndex];
        if (grainsToContinue > 0) {
            board[holeIndex] = 0;
            continueDistribution(holeIndex, grainsToContinue, currentGame.getCurrentDirection());
        }
    }

    private void switchPlayer() {
        currentGame.setCurrentPlayer(
                currentGame.getCurrentPlayer() == Player.HUMAN ? Player.COMPUTER : Player.HUMAN
        );
    }

    private String getCurrentPlayerMessage() {
        return currentGame.getCurrentPlayer() == Player.HUMAN ?
                "Votre tour ! 🎮" : "Tour de l'ordinateur... 🤖";
    }

    private void checkGameOver() {
        int humanPieces = currentGame.getTotalHumanPieces();
        int computerPieces = currentGame.getTotalComputerPieces();

        if (humanPieces == 0) {
            currentGame.setGameOver(true);
            currentGame.setWinner("COMPUTER");
            currentGame.setMessage("L'ordinateur a gagné ! 🏆");
        } else if (computerPieces == 0) {
            currentGame.setGameOver(true);
            currentGame.setWinner("HUMAN");
            currentGame.setMessage("Vous avez gagné ! 🎉");
        }
    }

    /**
     * IA de l'ordinateur avec stratégie basée sur graphe
     */
    private void computerMove() {
        if (currentGame.getCurrentPlayer() != Player.COMPUTER) {
            return;
        }

        int[] board = currentGame.getBoard();
        List<Integer> validMoves = new ArrayList<>();

        // Collecter tous les trous non-vides de l'ordinateur
        for (int i = 8; i < 16; i++) {
            if (board[i] > 0) {
                validMoves.add(i);
            }
        }

        if (!validMoves.isEmpty()) {
            // Stratégie: choisir le coup qui maximise les captures potentielles
            int bestMove = selectBestMove(validMoves);
            Direction chosenDirection = selectBestDirection(bestMove);

            currentGame.setCurrentDirection(chosenDirection);
            executeMove(bestMove);
            checkGameOver();

            if (!currentGame.isGameOver() && currentGame.getCurrentPlayer() == Player.COMPUTER) {
                computerMove();
            }
        }
    }

    /**
     * Sélection du meilleur coup (analyse de graphe)
     */
    private int selectBestMove(List<Integer> validMoves) {
        int bestMove = validMoves.get(0);
        int maxPotentialCapture = 0;

        for (int move : validMoves) {
            int potentialCapture = evaluateMove(move, Direction.CLOCKWISE);
            if (potentialCapture > maxPotentialCapture) {
                maxPotentialCapture = potentialCapture;
                bestMove = move;
            }
        }

        return bestMove;
    }

    /**
     * Évaluation d'un coup (simulation via graphe)
     */
    private int evaluateMove(int holeIndex, Direction direction) {
        int[] boardCopy = Arrays.copyOf(currentGame.getBoard(), TOTAL_HOLES);
        int grains = boardCopy[holeIndex];
        int currentHole = holeIndex;
        int potentialCapture = 0;

        // Simuler la distribution
        while (grains > 0) {
            currentHole = getNextNode(currentHole, direction);
            grains--;

            if (grains == 0 && canSimulateCapture(currentHole, boardCopy)) {
                int oppositeHole = currentGame.getOppositeHole(currentHole);
                potentialCapture = boardCopy[oppositeHole];
            }
        }

        return potentialCapture;
    }

    private boolean canSimulateCapture(int holeIndex, int[] board) {
        if (!currentGame.isComputerHole(holeIndex)) {
            return false;
        }

        if (currentGame.isFrontRow(holeIndex)) {
            int oppositeHole = currentGame.getOppositeHole(holeIndex);
            return board[oppositeHole] > 0;
        }

        return false;
    }

    private Direction selectBestDirection(int holeIndex) {
        // Pour l'instant, toujours horaire (peut être amélioré)
        return Direction.CLOCKWISE;
    }
}