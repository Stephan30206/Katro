package com.katro.backend.controller;

import com.katro.backend.model.Game;
import com.katro.backend.model.Move;
import com.katro.backend.model.Direction;
import com.katro.backend.model.Player;
import com.katro.backend.service.GameService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/game")
@CrossOrigin(origins = "http://localhost:3000")
public class GameController {

    @Autowired
    private GameService gameService;

    @PostMapping("/start")
    public ResponseEntity<Game> startNewGame() {
        Game game = gameService.startNewGame();
        return ResponseEntity.ok(game);
    }

    @GetMapping("/state")
    public ResponseEntity<Game> getGameState() {
        Game game = gameService.getCurrentGame();
        return ResponseEntity.ok(game);
    }

    @PostMapping("/move")
    public ResponseEntity<?> makeMove(@RequestBody MoveRequest moveRequest) {
        try {
            // Convertir la chaîne en enum
            Player player = Player.valueOf(moveRequest.getPlayer());
            Direction direction = Direction.valueOf(moveRequest.getDirection());

            Move move = new Move(moveRequest.getHoleIndex(), player, direction);
            Game game = gameService.makeMove(move);
            return ResponseEntity.ok(game);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Données invalides: " + e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur lors du mouvement: " + e.getMessage());
        }
    }

    // Classe interne pour la requête
    public static class MoveRequest {
        private int holeIndex;
        private String player;
        private String direction;

        // Getters et setters
        public int getHoleIndex() { return holeIndex; }
        public void setHoleIndex(int holeIndex) { this.holeIndex = holeIndex; }

        public String getPlayer() { return player; }
        public void setPlayer(String player) { this.player = player; }

        public String getDirection() { return direction; }
        public void setDirection(String direction) { this.direction = direction; }
    }
}