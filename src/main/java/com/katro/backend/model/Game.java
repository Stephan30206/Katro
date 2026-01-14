package com.katro.backend.model;

import lombok.Data;
import java.util.Arrays;

@Data
public class Game {
    private int[] board;
    private Player currentPlayer;
    private Direction currentDirection;
    private int humanScore;
    private int computerScore;
    private boolean gameOver;
    private String winner;
    private String message;

    public Game() {
        this.board = new int[16];
        Arrays.fill(board, 2);
        this.currentPlayer = Player.HUMAN;
        this.currentDirection = Direction.CLOCKWISE;
        this.humanScore = 0;
        this.computerScore = 0;
        this.gameOver = false;
        this.winner = null;
        this.message = "Votre tour ! Choisissez un trou et une direction.";
    }

    // Méthodes pour vérifier les rangées
    public boolean isHumanFrontRow(int index) {
        return index >= 0 && index < 4;
    }

    public boolean isHumanBackRow(int index) {
        return index >= 4 && index < 8;
    }

    public boolean isComputerFrontRow(int index) {
        return index >= 8 && index < 12;
    }

    public boolean isComputerBackRow(int index) {
        return index >= 12 && index < 16;
    }

    public boolean isFrontRow(int index) {
        return isHumanFrontRow(index) || isComputerFrontRow(index);
    }

    public boolean isBackRow(int index) {
        return isHumanBackRow(index) || isComputerBackRow(index);
    }

    public boolean isHumanHole(int index) {
        return index >= 0 && index < 8;
    }

    public boolean isComputerHole(int index) {
        return index >= 8 && index < 16;
    }

    // Trou opposé pour la capture
    public int getOppositeHole(int index) {
        if (index < 4) {
            return index + 8; // Rangée avant humain -> avant ordinateur
        } else if (index < 8) {
            return index + 8; // Rangée arrière humain -> arrière ordinateur
        } else if (index < 12) {
            return index - 8; // Rangée avant ordinateur -> avant humain
        } else {
            return index - 8; // Rangée arrière ordinateur -> arrière humain
        }
    }

    // Vérifier si un joueur n'a plus de pions en première rangée
    public boolean hasNoFrontRowPieces(Player player) {
        if (player == Player.HUMAN) {
            for (int i = 0; i < 4; i++) {
                if (board[i] > 0) return false;
            }
            return true;
        } else {
            for (int i = 8; i < 12; i++) {
                if (board[i] > 0) return false;
            }
            return true;
        }
    }

    public boolean hasPieces(Player player) {
        return player == Player.HUMAN ? getTotalHumanPieces() > 0 : getTotalComputerPieces() > 0;
    }

    public int getTotalHumanPieces() {
        int total = 0;
        for (int i = 0; i < 8; i++) {
            total += board[i];
        }
        return total;
    }

    public int getTotalComputerPieces() {
        int total = 0;
        for (int i = 8; i < 16; i++) {
            total += board[i];
        }
        return total;
    }
}