document.addEventListener('DOMContentLoaded', () => {
    const subjectContainer = document.getElementById('subject-container');
    const addSubjectBtn = document.getElementById('add-subject-btn');
    let subjectCount = 0;

    /**
     * Translates the C subjattendance logic into JavaScript.
     * @param {number} x - classes per week
     * @param {number} y - weeks left
     * @param {number} z - classes held till now
     * @param {number} a - classes attended
     * @param {number} targetPercentage - 0.75 or 0.65
     * @returns {Object} - { lecNeeded, bunkSafe, isEligible, totalClasses }
     */
    function subjattendance(x, y, z, a, targetPercentage) {
        const classesRemaining = x * y;
        const totalClassesTillEnd = classesRemaining + z;
        let changeA = a;
        let lecNeeded = 0;
        let attendance = 0;

        if (totalClassesTillEnd === 0) {
            return {
                lecNeeded: 0,
                bunkSafe: classesRemaining,
                isEligible: true,
                totalClasses: 0
            };
        }

        attendance = changeA / totalClassesTillEnd;

        // The core loop: simulate attending classes until target is met
        while (attendance < targetPercentage) {
            changeA++;
            lecNeeded++;
            attendance = changeA / totalClassesTillEnd;

            // Break if we've simulated attending all future classes
            if (lecNeeded > classesRemaining) {
                break;
            }
        }

        const bunkSafe = classesRemaining - lecNeeded;
        const isEligible = lecNeeded <= classesRemaining;

        return {
            lecNeeded: lecNeeded,
            bunkSafe: bunkSafe,
            isEligible: isEligible,
            totalClasses: totalClassesTillEnd,
            classesRemaining: classesRemaining
        };
    }

    // --- UI/Card Generation Logic ---

    function createSubjectCard() {
        subjectCount++;
        const cardId = `subject-${subjectCount}`;
        const targetPercDisplay = `target-perc-${subjectCount}`;
        
        const newCard = document.createElement('div');
        newCard.className = 'subject-card';
        newCard.id = cardId;
        newCard.innerHTML = `
            <h2>Subject #<span class="subject-number">${subjectCount}</span></h2>

            <div class="input-group">
                <label for="${cardId}-name">Subject Name (e.g., DS_PP):</label>
                <input type="text" id="${cardId}-name" value="Subject ${subjectCount}" required>
            </div>

            <div class="medical-toggle">
                <span>Medical Certificate Target (<span id="${targetPercDisplay}">75%</span>)</span>
                <div class="toggle-switch">
                    <input type="checkbox" id="${cardId}-medical">
                    <label for="${cardId}-medical"></label>
                </div>
            </div>

            <div class="grid-2-col">
                <div class="input-group">
                    <label for="${cardId}-x">Classes per Week:</label>
                    <input type="number" id="${cardId}-x" value="3" min="0" required>
                </div>
                <div class="input-group">
                    <label for="${cardId}-y">Weeks Left:</label>
                    <input type="number" id="${cardId}-y" value="8" min="0" required>
                </div>
                <div class="input-group">
                    <label for="${cardId}-z">Classes Held Till Now:</label>
                    <input type="number" id="${cardId}-z" value="18" min="0" required>
                </div>
                <div class="input-group">
                    <label for="${cardId}-a">Classes Attended:</label>
                    <input type="number" id="${cardId}-a" value="15" min="0" required>
                </div>
            </div>

            <button class="primary-btn calculate-btn">
                <i class="fas fa-calculator"></i> Calculate Attendance
            </button>

            <div class="results" style="display:none;">
                <div class="result-verdict" id="${cardId}-verdict"></div>
                
                <div class="metric-cards">
                    <div class="metric-card">
                        <div class="metric-value" id="${cardId}-attend">--</div>
                        <div class="metric-label">Classes to Attend</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value" id="${cardId}-bunk">--</div>
                        <div class="metric-label">Safe Bunks Remaining</div>
                    </div>
                </div>
                
                <p class="proxy-note" id="${cardId}-proxy" style="display:none;"></p>
            </div>
        `;

        // Insert the new card just before the "Add Subject" button
        subjectContainer.insertBefore(newCard, addSubjectBtn);

        // --- Event Listeners for the new card ---

        // 1. Update subject name in header
        document.getElementById(`${cardId}-name`).addEventListener('input', (e) => {
            newCard.querySelector('h2').textContent = e.target.value;
        });

        // 2. Medical Toggle (Target Percentage)
        const medicalToggle = document.getElementById(`${cardId}-medical`);
        medicalToggle.addEventListener('change', () => {
            const targetSpan = document.getElementById(targetPercDisplay);
            targetSpan.textContent = medicalToggle.checked ? '65%' : '75%';
        });

        // 3. Calculation Button
        newCard.querySelector('.calculate-btn').addEventListener('click', () => {
            calculateAndDisplay(cardId);
        });

        // Initial fade-in effect
        setTimeout(() => {
            newCard.style.opacity = 1;
            newCard.style.transform = 'translateY(0)';
        }, 50);
    }

    function calculateAndDisplay(cardId) {
        const targetPercentage = document.getElementById(`${cardId}-medical`).checked ? 0.65 : 0.75;
        
        // Get input values (ensuring they are numbers)
        const x = parseInt(document.getElementById(`${cardId}-x`).value) || 0;
        const y = parseInt(document.getElementById(`${cardId}-y`).value) || 0;
        const z = parseInt(document.getElementById(`${cardId}-z`).value) || 0;
        const a = parseInt(document.getElementById(`${cardId}-a`).value) || 0;
        const subjectName = document.getElementById(`${cardId}-name`).value;

        const results = subjattendance(x, y, z, a, targetPercentage);
        
        // --- Update UI with Results ---
        const resultDiv = document.querySelector(`#${cardId} .results`);
        const verdictDiv = document.getElementById(`${cardId}-verdict`);
        const attendValue = document.getElementById(`${cardId}-attend`);
        const bunkValue = document.getElementById(`${cardId}-bunk`);
        const proxyNote = document.getElementById(`${cardId}-proxy`);
        const targetPercDisplay = (targetPercentage * 100).toFixed(0);

        // Show the results section
        resultDiv.style.display = 'block';

        if (results.isEligible) {
            // SAFE
            verdictDiv.className = 'result-verdict verdict-safe';
            verdictDiv.innerHTML = `✅ YOU'RE SAFE! (${targetPercDisplay}%)`;
            attendValue.textContent = results.lecNeeded;
            bunkValue.textContent = results.bunkSafe;
            proxyNote.style.display = 'none';

        } else {
            // DANGER
            const proxyNeeded = results.lecNeeded - results.classesRemaining;

            verdictDiv.className = 'result-verdict verdict-danger';
            verdictDiv.innerHTML = `⚠️ DANGER ZONE! (${targetPercDisplay}%)`;
            attendValue.textContent = results.classesRemaining; // Attend all future classes
            bunkValue.textContent = 0; // Can't bunk any
            
            proxyNote.style.display = 'block';
            proxyNote.innerHTML = `💡 Even attending all ${results.classesRemaining} future classes, you need **${proxyNeeded}** 'proxy' classes to reach ${targetPercDisplay}%.`;
        }

        // Scroll to results
        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Initial setup: Add the first subject card on load
    createSubjectCard();

    // Event Listener for the main "Add Subject" button
    addSubjectBtn.addEventListener('click', createSubjectCard);
});