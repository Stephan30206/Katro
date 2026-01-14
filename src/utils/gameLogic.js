export const TOTAL_HOLES = 16;
export const INITIAL_SEEDS_PER_HOLE = 2;
export const HOLES_PER_PLAYER = 8;

export const createInitialState = () => ({
    board: Array(TOTAL_HOLES).fill(INITIAL_SEEDS_PER_HOLE),
    currentPlayer: 'HUMAN',
    scores: { human: 0, computer: 0 },
    gameOver: false,
    winner: null,
    isAnimating: false,
    animatingHole: -1,
});

// Direction circulaire SÉPARÉE pour chaque joueur
// HUMAIN : 0→4→5→6→7→3→2→1→0
// IA : 8→12→13→14→15→11→10→9→8
export const getNextHole = (currentHole, player) => {
    if (player === 'HUMAN') {
        if (currentHole === 0) return 4;
        if (currentHole === 4) return 5;
        if (currentHole === 5) return 6;
        if (currentHole === 6) return 7;
        if (currentHole === 7) return 3;
        if (currentHole === 3) return 2;
        if (currentHole === 2) return 1;
        if (currentHole === 1) return 0;
    } else {
        if (currentHole === 8) return 12;
        if (currentHole === 12) return 13;
        if (currentHole === 13) return 14;
        if (currentHole === 14) return 15;
        if (currentHole === 15) return 11;
        if (currentHole === 11) return 10;
        if (currentHole === 10) return 9;
        if (currentHole === 9) return 8;
    }
    return currentHole;
};

export const isFrontRow = (index) => {
    return (index >= 0 && index < 4) || (index >= 8 && index < 12);
};

// Mapping des trous adverses selon les règles du Katro
// La première ligne peut récupérer la première ligne adverse
// Si la première ligne adverse est vide, elle peut récupérer la deuxième ligne adverse
export const getOppositeHole = (index, board, player) => {
    let oppositeHole;

    // Front humain (0-3) → Front IA (8-11) OU Back IA (12-15) si front vide
    if (index === 0) {
        oppositeHole = 11;
        if (board[oppositeHole] === 0 && player === 'HUMAN') {
            const frontIAEmpty = board[8] === 0 && board[9] === 0 && board[10] === 0 && board[11] === 0;
            if (frontIAEmpty) oppositeHole = 15;
        }
        return oppositeHole;
    }
    if (index === 1) {
        oppositeHole = 10;
        if (board[oppositeHole] === 0 && player === 'HUMAN') {
            const frontIAEmpty = board[8] === 0 && board[9] === 0 && board[10] === 0 && board[11] === 0;
            if (frontIAEmpty) oppositeHole = 14;
        }
        return oppositeHole;
    }
    if (index === 2) {
        oppositeHole = 9;
        if (board[oppositeHole] === 0 && player === 'HUMAN') {
            const frontIAEmpty = board[8] === 0 && board[9] === 0 && board[10] === 0 && board[11] === 0;
            if (frontIAEmpty) oppositeHole = 13;
        }
        return oppositeHole;
    }
    if (index === 3) {
        oppositeHole = 8;
        if (board[oppositeHole] === 0 && player === 'HUMAN') {
            const frontIAEmpty = board[8] === 0 && board[9] === 0 && board[10] === 0 && board[11] === 0;
            if (frontIAEmpty) oppositeHole = 12;
        }
        return oppositeHole;
    }

    // Front IA (8-11) → Front humain (0-3) OU Back humain (4-7) si front vide
    if (index === 8) {
        oppositeHole = 3;
        if (board[oppositeHole] === 0 && player === 'COMPUTER') {
            const frontHumanEmpty = board[0] === 0 && board[1] === 0 && board[2] === 0 && board[3] === 0;
            if (frontHumanEmpty) oppositeHole = 7;
        }
        return oppositeHole;
    }
    if (index === 9) {
        oppositeHole = 2;
        if (board[oppositeHole] === 0 && player === 'COMPUTER') {
            const frontHumanEmpty = board[0] === 0 && board[1] === 0 && board[2] === 0 && board[3] === 0;
            if (frontHumanEmpty) oppositeHole = 6;
        }
        return oppositeHole;
    }
    if (index === 10) {
        oppositeHole = 1;
        if (board[oppositeHole] === 0 && player === 'COMPUTER') {
            const frontHumanEmpty = board[0] === 0 && board[1] === 0 && board[2] === 0 && board[3] === 0;
            if (frontHumanEmpty) oppositeHole = 5;
        }
        return oppositeHole;
    }
    if (index === 11) {
        oppositeHole = 0;
        if (board[oppositeHole] === 0 && player === 'COMPUTER') {
            const frontHumanEmpty = board[0] === 0 && board[1] === 0 && board[2] === 0 && board[3] === 0;
            if (frontHumanEmpty) oppositeHole = 4;
        }
        return oppositeHole;
    }

    // Back rows ne récupèrent jamais, mais on retourne quand même un mapping
    if (index === 4) return 15;
    if (index === 5) return 14;
    if (index === 6) return 13;
    if (index === 7) return 12;
    if (index === 12) return 7;
    if (index === 13) return 6;
    if (index === 14) return 5;
    if (index === 15) return 4;

    return index;
};

export const canCaptureAt = (holeIndex, board, player) => {
    const isOwnHole = (player === 'HUMAN' && holeIndex < 8) ||
        (player === 'COMPUTER' && holeIndex >= 8);

    // Doit appartenir au joueur
    if (!isOwnHole) return false;

    // SEULE LA PREMIÈRE LIGNE (FRONT ROW) PEUT RÉCUPÉRER
    // La deuxième ligne (back row) ne récupère JAMAIS
    if (!isFrontRow(holeIndex)) return false;

    const oppositeHole = getOppositeHole(holeIndex, board, player);

    // Le trou adverse doit avoir des grains
    if (board[oppositeHole] === 0) return false;

    // On peut capturer depuis la première ligne
    return true;
};