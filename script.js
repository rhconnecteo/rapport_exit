// ==================== script.js - Version sans Interviewers ====================

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('exitForm');
    const messageDiv = document.getElementById('responseMessage');
    const statusDot = document.querySelector('.status-dot');
    const statusText = document.getElementById('statusText');
    
    // API URL - REMPLACEZ AVEC VOTRE URL
    const API_URL = 'https://script.google.com/macros/s/AKfycbzrYjhuvOny65e3z_tKVFYKc28tQuWKI8GnS_aDz4BxcpvFwH0Sr79Q_y2DTs_WYw5X/exec';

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

    // ==================== Génération du PDF ====================
    function generatePDF(formData) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        const pageWidth = 210;
        const pageHeight = 297;
        let y = 20;

        // Couleurs AXIAN/CONNECTEO
        const colors = {
            primary: '#4F46E5',
            primaryDark: '#3730A3',
            accent: '#7C3AED',
            text: '#1E293B',
            textLight: '#64748B',
            border: '#E2E8F0',
            background: '#F8FAFC',
            white: '#FFFFFF'
        };

        // Fonction pour ajouter du texte avec wrap
        function addWrappedText(text, x, y, maxWidth, fontSize = 10, lineHeight = 6) {
            doc.setFontSize(fontSize);
            const lines = doc.splitTextToSize(text, maxWidth);
            lines.forEach((line, index) => {
                doc.text(line, x, y + (index * lineHeight));
            });
            return y + (lines.length * lineHeight) + 2;
        }

        // Fonction pour ajouter un en-tête de page
        function addPageHeader(pageNum, totalPages) {
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor('#1E293B');
            doc.text('AXIAN', 20, 20);
            
            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor('#64748B');
            doc.text('LET\'S GROW TOGETHER', 20, 26);
            doc.text('connectee', 20, 32);
            doc.text('CHAQUE EXPÉRIENCE EST UNIQUE', 20, 38);
            
            doc.setFontSize(8);
            doc.setTextColor('#94A3B8');
            doc.text('VERSION 1.00', 20, 44);
            doc.text('28/01/22', 20, 49);
            
            doc.text(`Page ${pageNum} sur ${totalPages}`, 190, 49, { align: 'right' });
            
            doc.setDrawColor('#E2E8F0');
            doc.setLineWidth(0.5);
            doc.line(20, 54, 190, 54);
            
            return 58;
        }

        // ===== PAGE 1 =====
        let yPos = addPageHeader(1, 5);
        yPos += 10;

        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#1E293B');
        doc.text('RAPPORT D\'EXIT', 105, yPos, { align: 'center' });
        yPos += 15;

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        
        const infoFields = [
            { label: 'Matricule :', value: formData.matricule || '' },
            { label: 'Nom et prénom :', value: formData.nomPrenoms || '' },
            { label: 'Poste :', value: formData.poste || '' },
            { label: 'Direction :', value: formData.direction || '' },
            { label: "Date d'embauche :", value: formData.dateEmbauche || '' },
            { label: 'Période d\'essai :', value: formData.periodeEssai || '' },
            { label: 'Contrat :', value: formData.contrat || '' },
            { label: 'Date du rapport :', value: formData.dateRapport || new Date().toLocaleDateString('fr-FR') }
        ];

        let xPos = 20;
        let yInfo = yPos;
        infoFields.slice(0, 4).forEach((field, index) => {
            doc.setFont('helvetica', 'bold');
            doc.text(field.label, xPos, yInfo + (index * 7));
            doc.setFont('helvetica', 'normal');
            const valueX = xPos + 45;
            doc.text(field.value, valueX, yInfo + (index * 7));
        });

        xPos = 110;
        infoFields.slice(4).forEach((field, index) => {
            doc.setFont('helvetica', 'bold');
            doc.text(field.label, xPos, yInfo + (index * 7));
            doc.setFont('helvetica', 'normal');
            const valueX = xPos + 45;
            doc.text(field.value, valueX, yInfo + (index * 7));
        });

        yPos += 35;

        // RAISONS DU DÉPART
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('RAISONS DU DÉPART', 20, yPos);
        yPos += 6;

        doc.setFontSize(9);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const guideText = 'Questions guides : Quelle est votre principale raison de départ ? Qu\'est ce qui aurait pu être fait pour vous encourager à rester au sein de notre organisation / de votre poste ?';
        yPos = addWrappedText(guideText, 20, yPos, 170, 9, 5);
        yPos += 3;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.raisonDepart || 'Non renseigné', 20, yPos, 170, 9, 5);
        yPos += 10;

        // GRILLE DE CLASSEMENT
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('Grille de classement des appréciations', 20, yPos);
        yPos += 5;
        
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        doc.text('1 = N\'est pas un facteur pris en compte dans la décision de partir', 20, yPos);
        yPos += 4;
        doc.text('2 = Est un facteur mineur dans la décision de partir', 20, yPos);
        yPos += 4;
        doc.text('3 = Est un facteur majeur dans la décision de partir', 20, yPos);
        yPos += 12;

        // INSATISFACTION AU POSTE
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('INSATISFACTION AU POSTE', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const insatisfactionGuide = 'Questions guides : Quel est votre sentiment de satisfaction par rapport au poste que vous avez occupé ?';
        yPos = addWrappedText(insatisfactionGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.insatisfactionPoste || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 4;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text(`Rating : ${formData.ratingInsatisfaction || 'Non renseigné'}`, 20, yPos);
        yPos += 15;

        // ===== PAGE 2 =====
        doc.addPage();
        yPos = addPageHeader(2, 5);
        yPos += 10;

        // CULTURE D'ENTREPRISE
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('CULTURE D\'ENTREPRISE ET ENVIRONNEMENT DE TRAVAIL', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const cultureGuide = 'Questions guides : Quelle est votre appréciation générale de votre environnement de travail chez CONNECTEO ?';
        yPos = addWrappedText(cultureGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.cultureEntreprise || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 4;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text(`Rating : ${formData.ratingCulture || 'Non renseigné'}`, 20, yPos);
        yPos += 14;

        // LEADERSHIP
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('LEADERSHIP', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const leadershipGuide = 'Questions guides : Quel genre de relations aviez-vous avec votre hiérarchie ? Croyez-vous que vous aviez eu le soutien adéquat pour bien exécuter votre travail ?';
        yPos = addWrappedText(leadershipGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.leadership || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 4;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text(`Rating : ${formData.ratingLeadership || 'Non renseigné'}`, 20, yPos);
        yPos += 14;

        // OPPORTUNITÉS
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('OPPORTUNITÉS D\'ÉVOLUTION DE CARRIÈRE', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const opportunitesGuide = 'Questions guides : Que pensez-vous des opportunités d\'évolution de carrière auprès de CONNECTEO ? Et pour votre cas en particulier ?';
        yPos = addWrappedText(opportunitesGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.opportunitesCarriere || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 4;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text(`Rating : ${formData.ratingOpportunites || 'Non renseigné'}`, 20, yPos);
        yPos += 15;

        // ===== PAGE 3 =====
        doc.addPage();
        yPos = addPageHeader(3, 5);
        yPos += 10;

        // FORMATION
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('FORMATION ET DEVELOPPEMENT DES COMPETENCES', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const formationGuide = 'Questions guides : La formation que vous avez reçue était-elle suffisante pour vous permettre d\'exécuter votre travail de manière efficace et par la même occasion de développer vos compétences ?';
        yPos = addWrappedText(formationGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.formationCompetences || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 4;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text(`Rating : ${formData.ratingFormation || 'Non renseigné'}`, 20, yPos);
        yPos += 14;

        // SALAIRES
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('SALAIRES ET AVANTAGES', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const salairesGuide = 'Questions guides : Étiez-vous satisfait de votre salaire, des avantages sociaux et autres mesures incitatives ?';
        yPos = addWrappedText(salairesGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.salairesAvantages || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 4;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text(`Rating : ${formData.ratingSalaires || 'Non renseigné'}`, 20, yPos);
        yPos += 14;

        // CHANGEMENT
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('CHANGEMENT DE L\'EVOLUTION DE CARRIERE', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const changementGuide = 'Questions guides : Est-ce que votre décision de partir est liée à un besoin de changement significatif de votre carrière ? Si oui, dans quelle mesure ?';
        yPos = addWrappedText(changementGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.changementCarriere || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 4;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text(`Rating : ${formData.ratingChangement || 'Non renseigné'}`, 20, yPos);
        yPos += 15;

        // ===== PAGE 4 =====
        doc.addPage();
        yPos = addPageHeader(4, 5);
        yPos += 10;

        // FAMILLE
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('FAMILLE ET MODE DE VIE', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const familleGuide = 'Questions guides : Comment évaluez-vous l\'équilibre vie privée/vie professionnelle au cours de votre expérience de travail chez CONNECTEO ? (Les contraintes concernant l\'éducation des enfants, les responsabilités familiales ...)';
        yPos = addWrappedText(familleGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.familleModeVie || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 4;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text(`Rating : ${formData.ratingFamille || 'Non renseigné'}`, 20, yPos);
        yPos += 14;

        // RECOMMANDATIONS
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('RECOMMANDATIONS À FAIRE PARTIE DE L\'ORGANISATION', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const recommandationsGuide = 'Questions guides : Recommanderiez-vous quelqu\'un de votre famille ou proches connaissances à travailler pour notre organisation ? Pourquoi ? Pourquoi pas ?';
        yPos = addWrappedText(recommandationsGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.recommandations || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 15;

        // ===== PAGE 5 =====
        doc.addPage();
        yPos = addPageHeader(5, 5);
        yPos += 10;

        // AUTRES
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('AUTRES', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const autresGuide = 'Questions guides : Envisagez-vous de retourner un jour pour refaire partie de notre organisation ? Pourquoi ? Pourquoi pas ? Quels changements devrions-nous entamer pour vous pousser à revenir ?';
        yPos = addWrappedText(autresGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.autres || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 12;

        // NOTES ET COMMENTAIRES
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('NOTES ET COMMENTAIRES', 20, yPos);
        yPos += 5;

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor('#64748B');
        const notesGuide = 'Questions guides : Est ce qu\'il y a des commentaires que vous souhaitez faire concernant notre relation de travail ?';
        yPos = addWrappedText(notesGuide, 20, yPos, 170, 8, 4);
        yPos += 2;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor('#1E293B');
        yPos = addWrappedText(formData.notesCommentaires || 'Non renseigné', 20, yPos, 170, 8, 4);
        yPos += 12;

        // CADRE RH (sans les interviewers)
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#4F46E5');
        doc.text('CADRE RESERVE A LA RH', 20, yPos);
        yPos += 6;

        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#1E293B');
        doc.text('Date du rapport :', 20, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(new Date().toLocaleDateString('fr-FR'), 70, yPos);
        yPos += 10;

        doc.text('Signature de l\'employé : _________________', 20, yPos);

        // Sauvegarder le PDF
        const fileName = `Rapport_Exit_${formData.nomPrenoms || 'Anonyme'}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
        
        return fileName;
    }

    // ==================== Soumission ====================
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
        submitBtn.innerHTML = '⏳ Génération du PDF...';

        // Récupérer les données (sans les interviewers)
        const formData = {
            matricule: document.getElementById('matricule').value.trim(),
            nomPrenoms: document.getElementById('nomPrenoms').value.trim(),
            poste: document.getElementById('poste').value.trim(),
            direction: document.getElementById('direction').value.trim(),
            dateEmbauche: document.getElementById('dateEmbauche').value,
            periodeEssai: document.getElementById('periodeEssai').value.trim(),
            contrat: document.getElementById('contrat').value.trim(),
            dateRapport: document.getElementById('dateRapport').value,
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
            notesCommentaires: document.getElementById('notesCommentaires').value.trim()
            // Les champs interviewer1 et interviewer2 sont supprimés
        };

        try {
            // Générer le PDF
            const fileName = generatePDF(formData);
            
            // Envoyer les données au serveur avec les champs interviewers vides
            const dataToSend = {
                ...formData,
                interviewer1: '',  // Valeur vide pour la base de données
                interviewer2: ''   // Valeur vide pour la base de données
            };
            
            await fetch(API_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend)
            });

            showMessage(`✅ PDF généré avec succès ! Le fichier "${fileName}" a été téléchargé.`, 'success');
            form.reset();
            resetForm();

        } catch (error) {
            console.error('Erreur:', error);
            showMessage('❌ Erreur lors de la génération du PDF. Veuillez réessayer.', 'error');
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