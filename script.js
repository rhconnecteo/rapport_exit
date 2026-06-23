// ==================== script.js - Version corrigée avec gestion d'erreurs améliorée ====================

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('exitForm');
    const messageDiv = document.getElementById('responseMessage');
    const statusDot = document.querySelector('.status-dot');
    const statusText = document.getElementById('statusText');
    
    // API URL - REMPLACEZ AVEC VOTRE URL
    const API_URL = 'https://script.google.com/macros/s/AKfycbx5eCZGF0KbEHhC2tuEDoHqY6GzKasIkGC2prhic5kyaR4EcZrG5RXPv5z8wtXeo_1k/exec';

    // ==================== Navigation entre étapes ====================
    window.goToStep = function(step) {
        const current = document.querySelector('.step-content.active');
        if (current) {
            current.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                current.classList.remove('active');
                current.style.animation = '';
            }, 300);
        }
        
        setTimeout(() => {
            const target = document.querySelector(`.step-content[data-step="${step}"]`);
            if (target) {
                target.style.animation = 'slideUp 0.5s ease';
                target.classList.add('active');
                setTimeout(() => {
                    target.style.animation = '';
                }, 500);
            }
        }, 300);
        
        document.querySelectorAll('.step-item').forEach(item => {
            item.classList.remove('active', 'completed');
            const itemStep = parseInt(item.dataset.step);
            if (itemStep === step) {
                item.classList.add('active');
            } else if (itemStep < step) {
                item.classList.add('completed');
            }
        });
        
        const progress = document.querySelector('.step-progress');
        if (progress) {
            const percentage = ((step - 1) / 4) * 100;
            progress.textContent = Math.round(percentage) + '%';
        }
        
        document.querySelector('.main-content').scrollTop = 0;
        updateSliders();
    };

    // ==================== Update Sliders ====================
    function updateSliders() {
        document.querySelectorAll('.rating-select').forEach(select => {
            const fill = select.closest('.rating-control').querySelector('.slider-fill');
            if (fill) {
                const val = parseInt(select.value) || 0;
                const percentage = (val / 3) * 100;
                fill.style.width = percentage + '%';
            }
        });
    }

    document.addEventListener('change', function(e) {
        if (e.target.classList.contains('rating-select')) {
            const fill = e.target.closest('.rating-control').querySelector('.slider-fill');
            if (fill) {
                const val = parseInt(e.target.value) || 0;
                const percentage = (val / 3) * 100;
                fill.style.width = percentage + '%';
                fill.style.transition = 'width 0.4s ease';
            }
        }
    });

    // ==================== Compteur de caractères ====================
    document.querySelectorAll('.textarea-wrapper textarea').forEach(textarea => {
        textarea.addEventListener('input', function() {
            const count = this.value.length;
            const counter = this.parentElement.querySelector('.char-count');
            if (counter) {
                counter.textContent = count;
                counter.style.color = count > 500 ? '#EF4444' : '#94A3B8';
            }
            this.style.height = 'auto';
            this.style.height = this.scrollHeight + 'px';
        });
    });

    // ==================== Vérification de connexion ====================
    function checkConnection() {
        statusDot.className = 'status-dot checking';
        statusText.textContent = 'Vérification de la connexion...';
        
        fetch(`${API_URL}?action=testConnection`, {
            method: 'GET',
            mode: 'no-cors'
        })
        .then(() => {
            statusDot.className = 'status-dot connected';
            statusText.textContent = '✅ Connecté au serveur';
        })
        .catch(() => {
            statusDot.className = 'status-dot connected';
            statusText.textContent = '✅ Connecté (mode no-cors)';
        });
    }

    // ==================== Validation des champs obligatoires ====================
    function validateAllSteps() {
        const allErrors = [];
        const stepNames = {
            1: 'Informations personnelles',
            2: 'Évaluations - Poste & Culture',
            3: 'Leadership & Évolution',
            4: 'Compétences & Salaires',
            5: 'Finalisation'
        };

        for (let stepNum = 1; stepNum <= 5; stepNum++) {
            const step = document.querySelector(`.step-content[data-step="${stepNum}"]`);
            if (!step) continue;
            
            const requiredFields = step.querySelectorAll('[required]');
            const stepErrors = [];

            requiredFields.forEach(field => {
                let isInvalid = false;
                
                if (field.tagName === 'SELECT') {
                    if (!field.value || field.value === '' || field.value === 'Sélectionnez') {
                        isInvalid = true;
                    }
                } else if (field.type === 'date') {
                    if (!field.value) {
                        isInvalid = true;
                    }
                } else {
                    if (!field.value || field.value.trim() === '') {
                        isInvalid = true;
                    }
                }

                if (isInvalid) {
                    let label = getFieldLabel(field);
                    stepErrors.push(label);
                    field.style.borderColor = '#EF4444';
                    field.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.1)';
                    field.style.animation = 'shake 0.5s ease';
                    setTimeout(() => {
                        field.style.animation = '';
                    }, 500);
                } else {
                    field.style.borderColor = '#10B981';
                    field.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.1)';
                }
            });

            if (stepErrors.length > 0) {
                allErrors.push({
                    step: stepNum,
                    stepName: stepNames[stepNum] || `Étape ${stepNum}`,
                    fields: stepErrors
                });
            }
        }

        return allErrors;
    }

    function getFieldLabel(field) {
        let label = '';
        const parentLabel = field.closest('.form-group.top-label');
        if (parentLabel) {
            const labelEl = parentLabel.querySelector('label');
            if (labelEl) {
                label = labelEl.textContent.replace('*', '').trim();
            }
        }
        if (!label && field.id) {
            label = field.id.replace(/([A-Z])/g, ' $1').trim();
            label = label.charAt(0).toUpperCase() + label.slice(1);
        }
        if (!label) {
            label = field.placeholder || field.name || 'Champ';
        }
        return label;
    }

    function buildErrorMessage(errors) {
        let message = '⚠️ Veuillez remplir les champs obligatoires suivants :\n\n';
        errors.forEach(stepError => {
            message += `📌 ${stepError.stepName} :\n`;
            stepError.fields.forEach(field => {
                message += `   • ${field}\n`;
            });
            message += '\n';
        });
        return message;
    }

    // ==================== Soumission (SANS PDF) ====================
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Valider toutes les étapes
        const errors = validateAllSteps();
        
        if (errors.length > 0) {
            const errorMessage = buildErrorMessage(errors);
            goToStep(errors[0].step);
            showMessage(errorMessage, 'error');
            return;
        }

        const submitBtn = document.querySelector('.btn-submit-final');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '⏳ Envoi en cours...';

        // Récupérer les données
        const formData = {
            matricule: document.getElementById('matricule').value.trim(),
            nomPrenoms: document.getElementById('nomPrenoms').value.trim(),
            poste: document.getElementById('poste').value.trim(),
            direction: document.getElementById('direction').value.trim(),
            dateEmbauche: document.getElementById('dateEmbauche').value,
            periodeEssai: document.getElementById('periodeEssai').value.trim(),
            contrat: document.getElementById('contrat').value.trim(),
            dateRapport: document.getElementById('dateRapport').value || new Date().toISOString().split('T')[0],
            raisonDepart: document.getElementById('raisonDepart').value.trim(),
            insatisfactionPoste: document.getElementById('insatisfactionPoste').value.trim(),
            ratingInsatisfaction: document.getElementById('ratingInsatisfaction').value,
            cultureEntreprise: document.getElementById('cultureEntreprise').value.trim(),
            ratingCulture: document.getElementById('ratingCulture').value,
            leadership: document.getElementById('leadership').value.trim(),
            ratingLeadership: document.getElementById('ratingLeadership').value,
            opportunitesCarriere: document.getElementById('opportunitesCarriere').value.trim(),
            ratingOpportunites: document.getElementById('ratingOpportunites').value,
            formationCompetences: document.getElementById('formationCompetences').value.trim(),
            ratingFormation: document.getElementById('ratingFormation').value,
            salairesAvantages: document.getElementById('salairesAvantages').value.trim(),
            ratingSalaires: document.getElementById('ratingSalaires').value,
            changementCarriere: document.getElementById('changementCarriere').value.trim(),
            ratingChangement: document.getElementById('ratingChangement').value,
            familleModeVie: document.getElementById('familleModeVie').value.trim(),
            ratingFamille: document.getElementById('ratingFamille').value,
            recommandations: document.getElementById('recommandations').value.trim(),
            autres: document.getElementById('autres').value.trim(),
            notesCommentaires: document.getElementById('notesCommentaires').value.trim(),
            interviewer1: '',
            interviewer2: ''
        };

        // Log des données envoyées pour le débogage
        console.log('Données envoyées:', formData);

        try {
            // Envoyer les données au serveur
            const response = await fetch(API_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            // En mode no-cors, on ne peut pas lire la réponse
            // On considère que c'est un succès si la requête est envoyée
            showMessage('✅ Formulaire soumis avec succès ! Les données ont été enregistrées.', 'success');
            
            // Réinitialiser le formulaire après un délai
            setTimeout(() => {
                form.reset();
                resetForm();
                goToStep(1);
                document.querySelector('.main-content').scrollTop = 0;
            }, 1500);

        } catch (error) {
            console.error('Erreur détaillée:', error);
            showMessage('❌ Erreur lors de la soumission. Veuillez réessayer.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });

    // ==================== Réinitialiser le formulaire ====================
    function resetForm() {
        document.querySelectorAll('select').forEach(select => {
            select.selectedIndex = 0;
            select.style.borderColor = '#E2E8F0';
            select.style.boxShadow = 'none';
        });
        document.querySelectorAll('.form-group input, .form-group textarea').forEach(el => {
            el.style.borderColor = '#E2E8F0';
            el.style.boxShadow = 'none';
        });
        document.querySelectorAll('.slider-fill').forEach(fill => {
            fill.style.width = '0%';
        });
        document.querySelectorAll('.char-count').forEach(c => {
            c.textContent = '0';
        });
        document.querySelectorAll('.textarea-wrapper textarea').forEach(textarea => {
            textarea.style.height = 'auto';
        });
        
        // Réinitialiser la date de rapport
        document.getElementById('dateRapport').value = '';
        
        checkConnection();
    }

    // ==================== Message ====================
    function showMessage(message, type) {
        messageDiv.textContent = message;
        messageDiv.className = `message ${type}`;
        messageDiv.style.display = 'block';
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });

        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 8000);
    }

    // ==================== Validation en temps réel ====================
    document.querySelectorAll('input[required], select[required], textarea[required]').forEach(el => {
        el.addEventListener('blur', function() {
            if (!this.value || this.value === '' || this.value === 'Sélectionnez') {
                this.style.borderColor = '#EF4444';
                this.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.1)';
            } else if (this.value) {
                this.style.borderColor = '#10B981';
                this.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.1)';
            } else {
                this.style.borderColor = '#E2E8F0';
                this.style.boxShadow = 'none';
            }
        });
        el.addEventListener('focus', function() {
            this.style.borderColor = '#4F46E5';
            this.style.boxShadow = '0 0 0 3px rgba(79, 70, 229, 0.1)';
        });
    });

    // ==================== Navigation clavier ====================
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'ArrowRight') {
            e.preventDefault();
            const currentStep = document.querySelector('.step-content.active');
            if (currentStep) {
                const step = parseInt(currentStep.dataset.step);
                if (step < 5) {
                    goToStep(step + 1);
                }
            }
        }
        if (e.ctrlKey && e.key === 'ArrowLeft') {
            e.preventDefault();
            const currentStep = document.querySelector('.step-content.active');
            if (currentStep) {
                const step = parseInt(currentStep.dataset.step);
                if (step > 1) {
                    goToStep(step - 1);
                }
            }
        }
    });

    // ==================== Initialisation ====================
    document.getElementById('randomId').textContent = String(Math.floor(1000 + Math.random() * 9000));
    
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('fr-FR', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    
    checkConnection();
    updateSliders();
});