// ========================================
// SYSTÈME DE GESTION DE TOURNOI
// ========================================

// État global
let editingMatchId = null;

// Données du tournoi
let tournamentData = {
    players: [],
    matches: []
};

// Charger les données au démarrage
function loadTournamentData() {
    const saved = localStorage.getItem('rlTournamentData');
    if (saved) {
        tournamentData = JSON.parse(saved);
        console.log('📊 Données du tournoi chargées:', tournamentData);
    }
}

// Sauvegarder les données
function saveTournamentData() {
    localStorage.setItem('rlTournamentData', JSON.stringify(tournamentData));
    console.log('💾 Données sauvegardées');
}

// Générer un ID unique
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ========================================
// GESTION DES JOUEURS
// ========================================

function addPlayer(pseudo) {
    // Vérifier si le pseudo existe déjà
    if (tournamentData.players.some(p => p.pseudo.toLowerCase() === pseudo.toLowerCase())) {
        return { success: false, message: 'Ce pseudo existe déjà !' };
    }

    const player = {
        id: generateId(),
        pseudo: pseudo.trim(),
        victoires: 0,
        pseudo: pseudo.trim(),
        victoires: 0,
        nuls: 0,
        defaites: 0,
        buts: 0,
        buts: 0,
        demolitions: 0,
        arrets: 0,
        tirs: 0,
        points: 0
    };

    tournamentData.players.push(player);
    saveTournamentData();
    return { success: true, message: `${pseudo} ajouté au tournoi !` };
}

function deletePlayer(playerId) {
    const player = tournamentData.players.find(p => p.id === playerId);
    if (!player) return;

    if (confirm(`Supprimer ${player.pseudo} du tournoi ? Tous ses matchs seront également supprimés.`)) {
        // Supprimer les matchs du joueur et recalculer les stats
        const matchesToRemove = tournamentData.matches.filter(
            m => m.joueur1.id === playerId || m.joueur2.id === playerId
        );
        
        // Recalculer les stats des adversaires
        matchesToRemove.forEach(match => {
            const otherPlayerId = match.joueur1.id === playerId ? match.joueur2.id : match.joueur1.id;
            const otherPlayer = tournamentData.players.find(p => p.id === otherPlayerId);
            if (otherPlayer) {
                // Retirer les stats de ce match
                const otherPlayerData = match.joueur1.id === otherPlayerId ? match.joueur1 : match.joueur2;
                otherPlayer.buts -= otherPlayerData.buts;
                otherPlayer.demolitions -= otherPlayerData.demolitions;
                otherPlayer.arrets -= otherPlayerData.arrets;
                otherPlayer.tirs -= otherPlayerData.tirs;
                
                // Retirer victoire/défaite et points
                if (match.vainqueur === otherPlayerId) {
                    otherPlayer.victoires--;
                    otherPlayer.points -= 3;
                } else if (match.vainqueur === 'draw') {
                    otherPlayer.nuls = (otherPlayer.nuls || 0) - 1;
                    otherPlayer.points -= 1;
                } else {
                    otherPlayer.defaites--;
                }
            }
        });
        
        // Supprimer les matchs
        tournamentData.matches = tournamentData.matches.filter(
            m => m.joueur1.id !== playerId && m.joueur2.id !== playerId
        );
        
        // Supprimer le joueur
        tournamentData.players = tournamentData.players.filter(p => p.id !== playerId);
        
        saveTournamentData();
        renderPlayers();
        renderPlayers();
        renderParticipantsMatrix(); // Mise à jour matrice
        renderPublicRanking(); // Mise à jour classement public
        updateGlobalStats();   // Mise à jour stats globales
        renderHistory();
        updatePlayerDropdowns();
        showMessage('player-message', `${player.pseudo} supprimé du tournoi`, 'success');
    }
}

function deleteMatch(matchId, force = false) {
    const match = tournamentData.matches.find(m => m.id === matchId);
    if (!match) return;

    if (force || confirm(`Supprimer ce match ? Les stats des joueurs seront recalculées.`)) {
        // Trouver les joueurs
        const player1 = tournamentData.players.find(p => p.id === match.joueur1.id);
        const player2 = tournamentData.players.find(p => p.id === match.joueur2.id);

        if (player1 && player2) {
            // Retirer les stats
            player1.buts -= match.joueur1.buts;
            player1.demolitions -= match.joueur1.demolitions;
            player1.arrets -= match.joueur1.arrets;
            player1.tirs -= match.joueur1.tirs;
            
            player2.buts -= match.joueur2.buts;
            player2.demolitions -= match.joueur2.demolitions;
            player2.arrets -= match.joueur2.arrets;
            player2.tirs -= match.joueur2.tirs;

            // Retirer victoire/défaite et points
            if (match.vainqueur === player1.id) {
                player1.victoires--;
                player1.points -= 3;
                player2.defaites--;
            } else if (match.vainqueur === 'draw') {
                player1.nuls = (player1.nuls || 0) - 1;
                player1.points -= 1;
                player2.nuls = (player2.nuls || 0) - 1;
                player2.points -= 1;
            } else {
                player2.victoires--;
                player2.points -= 3;
                player1.defaites--;
            }
        }

        // Supprimer le match
        tournamentData.matches = tournamentData.matches.filter(m => m.id !== matchId);
        
        saveTournamentData();
        renderPlayers();
        renderPublicRanking(); // Mise à jour classement public
        updateGlobalStats();   // Mise à jour stats globales
        renderParticipantsMatrix();
        renderPublicRanking(); // Mise à jour classement public
        updateGlobalStats();   // Mise à jour stats globales
        renderHistory();
        
        if (!force) {
            showMessage('match-message', 'Match supprimé et stats recalculées', 'success');
        }
    }
}

function editMatch(matchId) {
    const match = tournamentData.matches.find(m => m.id === matchId);
    if (!match) return;

    // Définir le match en cours d'édition
    editingMatchId = matchId;

    // Remplir le formulaire avec les données du match
    document.getElementById('match-player1').value = match.joueur1.id;
    document.getElementById('match-player2').value = match.joueur2.id;
    document.getElementById('score-player1').value = match.joueur1.buts;
    document.getElementById('score-player2').value = match.joueur2.buts;
    document.getElementById('demolitions-player1').value = match.joueur1.demolitions;
    document.getElementById('arrets-player1').value = match.joueur1.arrets;
    document.getElementById('tirs-player1').value = match.joueur1.tirs;
    document.getElementById('demolitions-player2').value = match.joueur2.demolitions;
    document.getElementById('arrets-player2').value = match.joueur2.arrets;
    document.getElementById('tirs-player2').value = match.joueur2.tirs;

    // Ouvrir les stats détaillées
    document.querySelector('.stats-details').open = true;

    // Changer le texte du bouton validation
    const submitBtn = document.querySelector('#record-match-form button[type="submit"]');
    if (submitBtn) submitBtn.innerHTML = '✅ Modifier le Match';

    // Afficher le bouton suppression
    const deleteBtn = document.getElementById('delete-match-btn');
    if (deleteBtn) deleteBtn.style.display = 'block';

    // Scroll vers le formulaire
    document.getElementById('record-match-form').scrollIntoView({ behavior: 'smooth' });
    
    showMessage('match-message', 'Match chargé. Modifiez ou Supprimez.', 'success');
}

function resetFormState() {
    const form = document.getElementById('record-match-form');
    if (form) form.reset();
    
    editingMatchId = null;
    
    // Reset bouton submit
    const submitBtn = document.querySelector('#record-match-form button[type="submit"]');
    if (submitBtn) submitBtn.innerHTML = '✅ Enregistrer le Match';
    
    // Cacher bouton delete
    const deleteBtn = document.getElementById('delete-match-btn');
    if (deleteBtn) deleteBtn.style.display = 'none';

    // Fermer détails
    document.querySelector('.stats-details').open = false;
}

function calculateRanking() {
    return tournamentData.players.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.victoires !== a.victoires) return b.victoires - a.victoires;
        return b.buts - a.buts;
    });
}

// ========================================
// GESTION DES MATCHS
// ========================================

function recordMatch(player1Id, player2Id, score1, score2, stats) {
    const player1 = tournamentData.players.find(p => p.id === player1Id);
    const player2 = tournamentData.players.find(p => p.id === player2Id);

    if (!player1 || !player2) {
        return { success: false, message: 'Joueurs introuvables' };
    }

    if (player1Id === player2Id) {
        return { success: false, message: 'Un joueur ne peut pas jouer contre lui-même !' };
    }

    // Déterminer le vainqueur ou nul
    let winner = null;
    let loser = null;
    let isDraw = false;

    if (score1 > score2) {
        winner = player1;
        loser = player2;
        winner.victoires++;
        winner.points += 3;
        loser.defaites++;
    } else if (score2 > score1) {
        winner = player2;
        loser = player1;
        winner.victoires++;
        winner.points += 3;
        loser.defaites++;
    } else {
        isDraw = true;
        player1.nuls = (player1.nuls || 0) + 1;
        player1.points += 1;
        player2.nuls = (player2.nuls || 0) + 1;
        player2.points += 1;
    }

    player1.buts += score1;
    player2.buts += score2;

    if (stats) {
        player1.demolitions += stats.demolitions1 || 0;
        player1.arrets += stats.arrets1 || 0;
        player1.tirs += stats.tirs1 || 0;
        player2.demolitions += stats.demolitions2 || 0;
        player2.arrets += stats.arrets2 || 0;
        player2.tirs += stats.tirs2 || 0;
    }

    // Créer l'entrée du match
    const match = {
        id: generateId(),
        date: new Date().toISOString(),
        joueur1: {
            id: player1.id,
            pseudo: player1.pseudo,
            buts: score1,
            demolitions: stats?.demolitions1 || 0,
            arrets: stats?.arrets1 || 0,
            tirs: stats?.tirs1 || 0
        },
        joueur2: {
            id: player2.id,
            pseudo: player2.pseudo,
            buts: score2,
            demolitions: stats?.demolitions2 || 0,
            arrets: stats?.arrets2 || 0,
            tirs: stats?.tirs2 || 0
        },
        vainqueur: isDraw ? 'draw' : winner.id
    };

    tournamentData.matches.unshift(match); // Ajouter au début
    saveTournamentData();

    return { 
        success: true, 
        message: isDraw 
            ? `Match enregistré ! Match nul ${score1}-${score2}`
            : `Match enregistré ! ${winner.pseudo} remporte la victoire ${score1}-${score2}` 
    };
}

// ========================================
// AFFICHAGE
// ========================================

function renderPlayers() {
    const tbody = document.getElementById('players-tbody');
    if (!tbody) return;

    if (tournamentData.players.length === 0) {
        tbody.innerHTML = '<tr class="empty-state"><td colspan="9">Aucun joueur inscrit.</td></tr>';
        return;
    }

    const ranked = calculateRanking();
    tbody.innerHTML = ranked.map((player, index) => {
        let badge = '';
        if (index === 0) badge = '<span class="position-badge gold">1</span>';
        else if (index === 1) badge = '<span class="position-badge silver">2</span>';
        else if (index === 2) badge = '<span class="position-badge bronze">3</span>';
        else badge = index + 1;

        return `
            <tr>
                <td>${badge}</td>
                <td><strong>${player.pseudo}</strong></td>
                <td>${player.victoires}</td>
                <td>${player.nuls || 0}</td>
                <td>${player.defaites}</td>
                <td>${player.buts}</td>
                <td>${player.demolitions}</td>
                <td>${player.arrets}</td>
                <td>${player.tirs}</td>
                <td><strong>${player.points}</strong></td>
                <td><button class="delete-btn player-delete-btn" data-id="${player.id}">🗑️</button></td>
            </tr>
        `;
    }).join('');
}

function renderPublicParticipants() {
    const grid = document.getElementById('participants-grid');
    if (!grid) return;

    if (tournamentData.players.length === 0) {
        grid.innerHTML = '<p class="empty-state" style="grid-column: 1/-1; text-align: center; color: rgba(255,255,255,0.7);">Aucun participant pour le moment.</p>';
        return;
    }

    // Trier par rang ou points pour l'affichage public ?
    // Par défaut, peut-être par points comme le classement
    const sorted = [...tournamentData.players].sort((a, b) => b.points - a.points);

    grid.innerHTML = sorted.map(player => {
        // Logique simplifiée pour le rang (basée sur les points/victoires fictivement ou "Non classé")
        // Pour l'instant on met juste les stats réelles
        return `
            <div class="participant-card">
                <div class="participant-avatar">🏎️</div>
                <h3>${player.pseudo}</h3>
                <p class="participant-rank">Joueur Inscrit</p>
                <p class="participant-stats">Victoires: ${player.victoires} | Buts: ${player.buts}</p>
            </div>
        `;
    }).join('');
}

function renderParticipantsMatrix() {
    const thead = document.getElementById('matrix-head');
    const tbody = document.getElementById('matrix-body');
    if (!thead || !tbody) return;

    if (tournamentData.players.length === 0) {
        thead.innerHTML = '';
        tbody.innerHTML = '<tr><td class="empty-state" colspan="100%">Aucun joueur inscrit.</td></tr>';
        return;
    }

    // Trier les joueurs (par points ou nom)
    const players = [...tournamentData.players].sort((a, b) => b.points - a.points);
    
    // Créer une Map des résultats pour accès rapide
    const resultsMap = new Map();
    tournamentData.matches.forEach(m => {
        // Clé "ID1-ID2"
        resultsMap.set(`${m.joueur1.id}-${m.joueur2.id}`, { p1Score: m.joueur1.buts, p2Score: m.joueur2.buts, winner: m.vainqueur });
        resultsMap.set(`${m.joueur2.id}-${m.joueur1.id}`, { p1Score: m.joueur2.buts, p2Score: m.joueur1.buts, winner: m.vainqueur });
    });

    // Générer le Header (Noms des joueurs en colonnes)
    let headerHTML = '<tr><th>Adversaire ➡️</th>';
    players.forEach(p => {
        headerHTML += `<th>${p.pseudo}</th>`;
    });
    headerHTML += '</tr>';
    thead.innerHTML = headerHTML;

    // Générer le Body (Lignes joueurs)
    let bodyHTML = '';
    players.forEach(rowPlayer => {
        bodyHTML += `<tr><td><strong>${rowPlayer.pseudo}</strong></td>`;
        
        players.forEach(colPlayer => {
            if (rowPlayer.id === colPlayer.id) {
                // Case diagonale (soi-même)
                bodyHTML += '<td class="cell-self"></td>';
            } else {
                const result = resultsMap.get(`${rowPlayer.id}-${colPlayer.id}`);
                if (result) {
                    // Match joué
                    if (result.winner === 'draw') {
                        bodyHTML += '<td class="cell-draw">N</td>';
                    } else if (result.winner === rowPlayer.id) {
                        bodyHTML += '<td class="cell-win">V</td>';
                    } else {
                        bodyHTML += '<td class="cell-loss">D</td>';
                    }
                } else {
                    // Pas de match
                    bodyHTML += '<td class="cell-empty">-</td>';
                }
            }
        });
        bodyHTML += '</tr>';
    });
    tbody.innerHTML = bodyHTML;
}

function renderPublicRanking() {
    const tbody = document.getElementById('public-ranking-tbody');
    if (!tbody) return;

    if (tournamentData.players.length === 0) {
        tbody.innerHTML = '<tr class="empty-state"><td colspan="10">Aucun joueur pour le moment.</td></tr>';
        return;
    }

    const ranked = calculateRanking();
    tbody.innerHTML = ranked.map((player, index) => {
        let badge = '';
        let trClass = '';
        
        if (index === 0) { badge = '<span class="medal">🥇</span> 1'; trClass = 'podium-1'; }
        else if (index === 1) { badge = '<span class="medal">🥈</span> 2'; trClass = 'podium-2'; }
        else if (index === 2) { badge = '<span class="medal">🥉</span> 3'; trClass = 'podium-3'; }
        else { badge = index + 1; }

        return `
            <tr class="${trClass}">
                <td>${badge}</td>
                <td><strong>${player.pseudo}</strong></td>
                <td>${player.victoires}</td>
                <td>${player.nuls || 0}</td>
                <td>${player.defaites}</td>
                <td>${player.buts}</td>
                <td>${player.demolitions}</td>
                <td>${player.arrets}</td>
                <td>${player.tirs}</td>
                <td><strong>${player.points}</strong></td>
            </tr>
        `;
    }).join('');
}

function updateGlobalStats() {
    const totalMatchesEl = document.getElementById('total-matches');
    const totalGoalsEl = document.getElementById('total-goals');
    const totalParticipantsEl = document.getElementById('total-participants');

    if (totalMatchesEl) totalMatchesEl.textContent = tournamentData.matches.length;
    if (totalParticipantsEl) totalParticipantsEl.textContent = tournamentData.players.length;

    if (totalGoalsEl) {
        const totalGoals = tournamentData.players.reduce((sum, p) => sum + (p.buts || 0), 0);
        totalGoalsEl.textContent = totalGoals;
    }
}

function renderHistory() {
    const historyDiv = document.getElementById('match-history');
    if (!historyDiv) return;

    if (tournamentData.matches.length === 0) {
        historyDiv.innerHTML = '<p class="empty-state">Aucun match enregistré</p>';
        return;
    }

    const recentMatches = tournamentData.matches.slice(0, 20);
    historyDiv.innerHTML = recentMatches.map(match => {
        const date = new Date(match.date);
        const dateStr = date.toLocaleDateString('fr-FR') + ' ' + date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        
        const isJ1Winner = match.vainqueur === match.joueur1.id;
        const isDraw = match.vainqueur === 'draw';
        
        // Classes CSS pour winner/loser/draw
        const classJ1 = isDraw ? 'draw' : (isJ1Winner ? 'winner' : 'loser');
        const classJ2 = isDraw ? 'draw' : (!isJ1Winner ? 'winner' : 'loser');

        return `
            <div class="match-item" onclick="editMatch('${match.id}')" style="cursor: pointer;" title="Cliquer pour modifier ce match">
                <div class="match-result">
                    <span class="${classJ1}">${match.joueur1.pseudo}</span>
                    <strong> ${match.joueur1.buts} - ${match.joueur2.buts} </strong>
                    <span class="${classJ2}">${match.joueur2.pseudo}</span>
                </div>
                <div class="match-stats">
                    <div>📊 ${match.joueur1.pseudo}: ${match.joueur1.demolitions} démo, ${match.joueur1.arrets} arrêts, ${match.joueur1.tirs} tirs</div>
                    <div>📊 ${match.joueur2.pseudo}: ${match.joueur2.demolitions} démo, ${match.joueur2.arrets} arrêts, ${match.joueur2.tirs} tirs</div>
                </div>
                <div class="match-date">🕐 ${dateStr} • <span style="color: #00ccff;">✏️ Cliquer pour modifier</span></div>
            </div>
        `;
    }).join('');
}

function updatePlayerDropdowns() {
    const select1 = document.getElementById('match-player1');
    const select2 = document.getElementById('match-player2');
    
    if (!select1 || !select2) return;

    const options = tournamentData.players.map(p => 
        `<option value="${p.id}">${p.pseudo}</option>`
    ).join('');

    select1.innerHTML = '<option value="">Sélectionner...</option>' + options;
    select2.innerHTML = '<option value="">Sélectionner...</option>' + options;
}

function showMessage(elementId, text, type) {
    const msgEl = document.getElementById(elementId);
    if (!msgEl) return;

    msgEl.textContent = text;
    msgEl.className = `message ${type}`;
    
    setTimeout(() => {
        msgEl.className = 'message';
    }, 4000);
}

// ========================================
// EVENT LISTENERS
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Charger les données
    loadTournamentData();
    renderPlayers();
    renderPlayers();
    renderParticipantsMatrix();
    renderPublicRanking(); // Init
    updateGlobalStats();   // Init
    renderHistory();
    updatePlayerDropdowns();

    // Formulaire d'ajout de joueur
    const addPlayerForm = document.getElementById('add-player-form');
    if (addPlayerForm) {
        addPlayerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = document.getElementById('player-pseudo');
            const pseudo = input.value.trim();

            if (!pseudo) {
                showMessage('player-message', 'Veuillez entrer un pseudo', 'error');
                return;
            }

            const result = addPlayer(pseudo);
            showMessage('player-message', result.message, result.success ? 'success' : 'error');

            if (result.success) {
                input.value = '';
                renderPlayers();
                renderParticipantsMatrix();
                renderPublicRanking(); // Update après ajout
                updateGlobalStats();   // Update après ajout
                updatePlayerDropdowns();
            }
        });
    }

    // Formulaire d'enregistrement de match
    const recordMatchForm = document.getElementById('record-match-form');
    if (recordMatchForm) {
        recordMatchForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const player1Id = document.getElementById('match-player1').value;
            const player2Id = document.getElementById('match-player2').value;
            const score1 = parseInt(document.getElementById('score-player1').value);
            const score2 = parseInt(document.getElementById('score-player2').value);

            if (!player1Id || !player2Id) {
                showMessage('match-message', 'Veuillez sélectionner les deux joueurs', 'error');
                return;
            }

            const stats = {
                demolitions1: parseInt(document.getElementById('demolitions-player1').value) || 0,
                arrets1: parseInt(document.getElementById('arrets-player1').value) || 0,
                tirs1: parseInt(document.getElementById('tirs-player1').value) || 0,
                demolitions2: parseInt(document.getElementById('demolitions-player2').value) || 0,
                arrets2: parseInt(document.getElementById('arrets-player2').value) || 0,
                tirs2: parseInt(document.getElementById('tirs-player2').value) || 0
            };

            // Si on est en mode édition, on supprime l'ancien match d'abord (sans confirmation)
            let isEdit = false;
            let originalDate = null;
            
            if (editingMatchId) {
                // Récupérer la date originale pour la conserver si souhaité (optionnel, ici on génère une nouvelle date pour marquer la modif, ou on garde l'ancienne ?)
                // Le user veut "écraser", donc gardons la date originale pour faire propre ?
                const oldMatch = tournamentData.matches.find(m => m.id === editingMatchId);
                if (oldMatch) originalDate = oldMatch.date;
                
                deleteMatch(editingMatchId, true); // true = force sans confirm
                editingMatchId = null; // Reset
                isEdit = true;
                
                // Remettre le bouton à son état initial
                const submitBtn = document.querySelector('#record-match-form button[type="submit"]');
                if (submitBtn) submitBtn.innerHTML = '✅ Enregistrer le Match';
            }

            const result = recordMatch(player1Id, player2Id, score1, score2, stats);
            
            // Si c'était une édition, on peut restaurer la date originale sur le nouveau match créé (qui est le premier de la liste)
            if (isEdit && result.success && originalDate) {
                tournamentData.matches[0].date = originalDate;
                saveTournamentData();
                renderHistory(); // Re-render pour la date
            }

            showMessage('match-message', isEdit ? 'Match modifié avec succès !' : result.message, result.success ? 'success' : 'error');

            if (result.success) {
                resetFormState();
                renderPlayers();
                renderParticipantsMatrix(); // Update matrice
                renderPublicRanking();      // Update classement public
                updateGlobalStats();        // Update totaux
                renderHistory();
            }
        });
    }

    // Listener pour le bouton supprimer en mode édition
    const deleteMatchBtn = document.getElementById('delete-match-btn');
    if (deleteMatchBtn) {
        deleteMatchBtn.addEventListener('click', () => {
            if (editingMatchId) {
                if (confirm('Voulez-vous vraiment supprimer définitivement ce match ?')) {
                    deleteMatch(editingMatchId, true); // Force delete
                    resetFormState();
                    renderPlayers();
                    renderParticipantsMatrix();
                    renderPublicRanking();
                    updateGlobalStats();
                    renderHistory();
                    showMessage('match-message', 'Match supprimé avec succès.', 'success');
                }
            }
        });
    }

    // Les boutons d'historique et reset ont été supprimés
    // Les matchs sont maintenant supprimables en cliquant dessus

    // Listener délégué pour la suppression des joueurs (plus robuste que onclick inline)
    const playersTable = document.getElementById('players-tbody');
    if (playersTable) {
        playersTable.addEventListener('click', (e) => {
            // Remonter vers le bouton si on clique sur l'icône
            const btn = e.target.closest('.delete-btn');
            if (btn && btn.dataset.id) {
                deletePlayer(btn.dataset.id);
            }
        });
    }

    console.log('🎮 Système de gestion de tournoi initialisé');
});

// Exposer les fonctions globalement pour les onclick
window.deletePlayer = deletePlayer;
window.deleteMatch = deleteMatch;
window.editMatch = editMatch;
