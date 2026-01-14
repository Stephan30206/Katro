import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/game';

export const gameService = {
    startNewGame: async () => {
        try {
            const response = await axios.post(`${API_BASE_URL}/start`);
            return response.data;
        } catch (error) {
            console.error('Erreur démarrage jeu:', error);
            throw error;
        }
    },

    getGameState: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/state`);
            return response.data;
        } catch (error) {
            console.error('Erreur état jeu:', error);
            throw error;
        }
    },

    makeMove: async (moveData) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/move`, moveData, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Erreur mouvement:', error.response?.data || error.message);
            throw error;
        }
    }
};