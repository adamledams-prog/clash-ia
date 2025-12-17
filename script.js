// Configuration des difficultés
const difficultySettings = {
    facile: {
        name: "Facile",
        aiSpeed: 1000,
        aiAccuracy: 0.6,
        description: "L'IA prend son temps et fait quelques erreurs"
    },
    difficile: {
        name: "Difficile",
        aiSpeed: 500,
        aiAccuracy: 0.8,
        description: "L'IA joue rapidement avec une bonne précision"
    },
    hardcore: {
        name: "Hardcore",
        aiSpeed: 200,
        aiAccuracy: 0.95,
        description: "L'IA joue de manière quasi-parfaite!"
    }
};

// Stockage de la difficulté sélectionnée
let selectedDifficulty = null;

// Fonction appelée lors du clic sur un bouton de difficulté
function startGame(difficulty) {
    selectedDifficulty = difficulty;
    const settings = difficultySettings[difficulty];
    
    console.log(`Démarrage du jeu en mode: ${settings.name}`);
    console.log(`Vitesse de l'IA: ${settings.aiSpeed}ms`);
    console.log(`Précision de l'IA: ${settings.aiAccuracy * 100}%`);
    
    // Animation de confirmation
    const cards = document.querySelectorAll('.difficulty-card');
    cards.forEach(card => {
        if (card.dataset.difficulty === difficulty) {
            card.style.transform = 'scale(1.1)';
            card.style.boxShadow = '0 20px 50px rgba(102, 126, 234, 0.6)';
        } else {
            card.style.opacity = '0.5';
        }
    });
    
    // Redirection vers le jeu après 1 seconde
    setTimeout(() => {
        window.location.href = difficulty + '.html';
    }, 500);
}

// Animation au survol des cartes
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.difficulty-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            const difficulty = card.dataset.difficulty;
            console.log(`Survol: ${difficultySettings[difficulty].name}`);
        });
    });
});

// Fonction utilitaire pour l'IA (sera utilisée plus tard dans le jeu)
function getAISettings() {
    return selectedDifficulty ? difficultySettings[selectedDifficulty] : difficultySettings.facile;
}

// Export pour utilisation dans d'autres fichiers
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { difficultySettings, getAISettings };
}
