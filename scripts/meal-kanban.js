// Meal Kanban JavaScript functionality

// Global variables
let meals = [];
let weeklyPlan = {
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: []
};

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

// Initialize the page
document.addEventListener('DOMContentLoaded', async function() {
    await loadMeals();
    loadWeeklyPlan();
    initializeDragAndDrop();
    renderWeeklyPlan();
    updateWeekStats();
});

// Load meals from JSON file
async function loadMeals() {
    try {
        const response = await fetch('data/meals.json');
        const data = await response.json();
        meals = data.meals;
    } catch (error) {
        console.error('Error loading meals:', error);
        showError('Failed to load meals data.');
    }
}

// Load weekly plan from localStorage
function loadWeeklyPlan() {
    const savedAssignments = localStorage.getItem('mealAssignments');
    if (savedAssignments) {
        const assignments = JSON.parse(savedAssignments);
        
        // Reset weekly plan
        days.forEach(day => {
            weeklyPlan[day] = [];
        });
        
        // Populate weekly plan from assignments
        Object.entries(assignments).forEach(([mealId, day]) => {
            const meal = meals.find(m => m.id === parseInt(mealId));
            if (meal && weeklyPlan[day]) {
                weeklyPlan[day].push({
                    ...meal,
                    uniqueId: `${meal.id}-${Date.now()}-${Math.random()}`
                });
            }
        });
    }
}

// Initialize drag and drop functionality
function initializeDragAndDrop() {
    days.forEach(day => {
        const dropZone = document.querySelector(`[data-day="${day}"] .meal-drop-zone`);
        if (dropZone) {
            dropZone.addEventListener('dragover', handleDragOver);
            dropZone.addEventListener('drop', (e) => handleDrop(e, day));
            dropZone.addEventListener('dragenter', handleDragEnter);
            dropZone.addEventListener('dragleave', handleDragLeave);
        }
    });
}

// Drag and drop event handlers
function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    e.preventDefault();
    this.classList.add('drag-over');
}

function handleDragLeave(e) {
    if (!this.contains(e.relatedTarget)) {
        this.classList.remove('drag-over');
    }
}

function handleDrop(e, targetDay) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    const dragData = e.dataTransfer.getData('text/plain');
    
    try {
        const data = JSON.parse(dragData);
        
        if (data.type === 'kanban-meal') {
            // Moving meal within kanban
            moveMealBetweenDays(data.uniqueId, data.fromDay, targetDay);
        } else if (data.type === 'new-meal') {
            // Adding new meal from meal cards page
            addMealToDay(data.mealId, targetDay);
        }
    } catch (error) {
        console.error('Error handling drop:', error);
    }
}

// Move meal between days in kanban
function moveMealBetweenDays(uniqueId, fromDay, toDay) {
    if (fromDay === toDay) return;
    
    const mealIndex = weeklyPlan[fromDay].findIndex(meal => meal.uniqueId === uniqueId);
    if (mealIndex === -1) return;
    
    const meal = weeklyPlan[fromDay].splice(mealIndex, 1)[0];
    weeklyPlan[toDay].push(meal);
    
    saveWeeklyPlan();
    renderWeeklyPlan();
    updateWeekStats();
    
    showToast(`Moved ${meal.name} to ${capitalizeFirst(toDay)}`);
}

// Add meal to a specific day
function addMealToDay(mealId, day) {
    const meal = meals.find(m => m.id === mealId);
    if (!meal) return;
    
    const mealCopy = {
        ...meal,
        uniqueId: `${meal.id}-${Date.now()}-${Math.random()}`
    };
    
    weeklyPlan[day].push(mealCopy);
    
    saveWeeklyPlan();
    renderWeeklyPlan();
    updateWeekStats();
    
    showToast(`Added ${meal.name} to ${capitalizeFirst(day)}`);
}

// Remove meal from day
function removeMealFromDay(uniqueId, day) {
    const mealIndex = weeklyPlan[day].findIndex(meal => meal.uniqueId === uniqueId);
    if (mealIndex === -1) return;
    
    const meal = weeklyPlan[day].splice(mealIndex, 1)[0];
    
    saveWeeklyPlan();
    renderWeeklyPlan();
    updateWeekStats();
    
    showToast(`Removed ${meal.name} from ${capitalizeFirst(day)}`);
}

// Save weekly plan to localStorage
function saveWeeklyPlan() {
    const assignments = {};
    
    days.forEach(day => {
        weeklyPlan[day].forEach(meal => {
            // Only save the first instance of each meal ID per day
            if (!assignments[meal.id]) {
                assignments[meal.id] = day;
            }
        });
    });
    
    localStorage.setItem('mealAssignments', JSON.stringify(assignments));
}

// Render the weekly plan
function renderWeeklyPlan() {
    days.forEach(day => {
        const dropZone = document.querySelector(`[data-day="${day}"] .meal-drop-zone`);
        if (!dropZone) return;
        
        const dayMeals = weeklyPlan[day];
        
        if (dayMeals.length === 0) {
            dropZone.innerHTML = `
                <div class="empty-state">
                    <p>Drop meals here or</p>
                    <a href="meal-cards.html" class="add-meal-link">+ Add Meals</a>
                </div>
            `;
        } else {
            dropZone.innerHTML = dayMeals.map(meal => createKanbanMealItem(meal, day)).join('');
            addKanbanMealListeners(day);
        }
        
        updateDayMacros(day);
    });
}

// Create HTML for kanban meal item
function createKanbanMealItem(meal, day) {
    return `
        <div class="kanban-meal-item" 
             data-unique-id="${meal.uniqueId}" 
             data-day="${day}"
             draggable="true">
            <button class="remove-meal" onclick="removeMealFromDay('${meal.uniqueId}', '${day}')">×</button>
            <div class="kanban-meal-header">
                <span class="kanban-meal-emoji">${meal.image}</span>
                <div class="kanban-meal-name">${meal.name}</div>
                <div class="kanban-meal-category">${meal.category}</div>
            </div>
            <div class="kanban-meal-macros">
                <div class="kanban-macro calories">
                    <div class="kanban-macro-label">Cal</div>
                    <div class="kanban-macro-value">${meal.macros.calories}</div>
                </div>
                <div class="kanban-macro protein">
                    <div class="kanban-macro-label">P</div>
                    <div class="kanban-macro-value">${meal.macros.protein}g</div>
                </div>
                <div class="kanban-macro carbs">
                    <div class="kanban-macro-label">C</div>
                    <div class="kanban-macro-value">${meal.macros.carbs}g</div>
                </div>
                <div class="kanban-macro fat">
                    <div class="kanban-macro-label">F</div>
                    <div class="kanban-macro-value">${meal.macros.fat}g</div>
                </div>
            </div>
        </div>
    `;
}

// Add event listeners to kanban meal items
function addKanbanMealListeners(day) {
    const mealItems = document.querySelectorAll(`[data-day="${day}"] .kanban-meal-item`);
    
    mealItems.forEach(item => {
        item.addEventListener('dragstart', handleKanbanDragStart);
        item.addEventListener('dragend', handleKanbanDragEnd);
        
        // Touch events for mobile
        item.addEventListener('touchstart', handleTouchStart, { passive: false });
        item.addEventListener('touchmove', handleTouchMove, { passive: false });
        item.addEventListener('touchend', handleTouchEnd);
    });
}

// Kanban drag event handlers
function handleKanbanDragStart(e) {
    this.classList.add('dragging');
    
    const dragData = {
        type: 'kanban-meal',
        uniqueId: this.dataset.uniqueId,
        fromDay: this.dataset.day
    };
    
    e.dataTransfer.setData('text/plain', JSON.stringify(dragData));
    e.dataTransfer.effectAllowed = 'move';
}

function handleKanbanDragEnd(e) {
    this.classList.remove('dragging');
}

// Touch event handlers for mobile
let touchStartPos = null;
let draggedElement = null;

function handleTouchStart(e) {
    touchStartPos = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
    };
    draggedElement = this;
}

function handleTouchMove(e) {
    if (!touchStartPos || !draggedElement) return;
    
    e.preventDefault();
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartPos.x;
    const deltaY = touch.clientY - touchStartPos.y;
    
    if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
        draggedElement.classList.add('dragging');
        draggedElement.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
        draggedElement.style.zIndex = '1000';
    }
}

function handleTouchEnd(e) {
    if (!draggedElement) return;
    
    draggedElement.classList.remove('dragging');
    draggedElement.style.transform = '';
    draggedElement.style.zIndex = '';
    
    const touch = e.changedTouches[0];
    const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
    const targetDropZone = elementBelow?.closest('.meal-drop-zone');
    
    if (targetDropZone) {
        const targetDay = targetDropZone.closest('.day-column').dataset.day;
        const fromDay = draggedElement.dataset.day;
        const uniqueId = draggedElement.dataset.uniqueId;
        
        if (targetDay && fromDay && targetDay !== fromDay) {
            moveMealBetweenDays(uniqueId, fromDay, targetDay);
        }
    }
    
    touchStartPos = null;
    draggedElement = null;
}

// Update day macros
function updateDayMacros(day) {
    const dayMeals = weeklyPlan[day];
    const macros = calculateDayMacros(dayMeals);
    
    const dayColumn = document.querySelector(`[data-day="${day}"]`);
    if (!dayColumn) return;
    
    const proteinSpan = dayColumn.querySelector('.macro.protein .value');
    const carbsSpan = dayColumn.querySelector('.macro.carbs .value');
    const fatSpan = dayColumn.querySelector('.macro.fat .value');
    
    if (proteinSpan) proteinSpan.textContent = macros.protein;
    if (carbsSpan) carbsSpan.textContent = macros.carbs;
    if (fatSpan) fatSpan.textContent = macros.fat;
}

// Calculate macros for a day
function calculateDayMacros(dayMeals) {
    return dayMeals.reduce((totals, meal) => {
        totals.calories += meal.macros.calories;
        totals.protein += meal.macros.protein;
        totals.carbs += meal.macros.carbs;
        totals.fat += meal.macros.fat;
        return totals;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

// Update week statistics
function updateWeekStats() {
    const totalMeals = days.reduce((total, day) => total + weeklyPlan[day].length, 0);
    
    const weekTotals = days.reduce((totals, day) => {
        const dayMacros = calculateDayMacros(weeklyPlan[day]);
        totals.calories += dayMacros.calories;
        totals.protein += dayMacros.protein;
        totals.carbs += dayMacros.carbs;
        totals.fat += dayMacros.fat;
        return totals;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
    
    const avgProtein = totalMeals > 0 ? Math.round(weekTotals.protein / 7) : 0;
    const avgCarbs = totalMeals > 0 ? Math.round(weekTotals.carbs / 7) : 0;
    const avgFat = totalMeals > 0 ? Math.round(weekTotals.fat / 7) : 0;
    
    document.getElementById('totalMeals').textContent = totalMeals;
    document.getElementById('avgProtein').textContent = `${avgProtein}g`;
    document.getElementById('avgCarbs').textContent = `${avgCarbs}g`;
    document.getElementById('avgFat').textContent = `${avgFat}g`;
}

// Clear entire week
function clearWeek() {
    if (!confirm('Are you sure you want to clear all meals from this week?')) {
        return;
    }
    
    days.forEach(day => {
        weeklyPlan[day] = [];
    });
    
    localStorage.removeItem('mealAssignments');
    renderWeeklyPlan();
    updateWeekStats();
    
    showToast('Week cleared successfully!');
}

// Export meal plan
function exportPlan() {
    const exportData = generateExportData();
    showExportModal(exportData);
}

// Generate export data
function generateExportData() {
    let exportText = '🍽️ WEEKLY MEAL PLAN\n';
    exportText += '=' .repeat(50) + '\n\n';
    
    days.forEach(day => {
        const dayName = capitalizeFirst(day);
        const dayMeals = weeklyPlan[day];
        const dayMacros = calculateDayMacros(dayMeals);
        
        exportText += `📅 ${dayName.toUpperCase()}\n`;
        exportText += '-'.repeat(20) + '\n';
        
        if (dayMeals.length === 0) {
            exportText += 'No meals planned\n\n';
        } else {
            dayMeals.forEach((meal, index) => {
                exportText += `${index + 1}. ${meal.image} ${meal.name}\n`;
                exportText += `   Category: ${capitalizeFirst(meal.category)}\n`;
                exportText += `   Macros: ${meal.macros.calories} cal, ${meal.macros.protein}g protein, ${meal.macros.carbs}g carbs, ${meal.macros.fat}g fat\n`;
                exportText += `   Prep time: ${meal.prepTime}\n\n`;
            });
            
            exportText += `📊 Daily Totals: ${dayMacros.calories} cal, ${dayMacros.protein}g protein, ${dayMacros.carbs}g carbs, ${dayMacros.fat}g fat\n\n`;
        }
        
        exportText += '\n';
    });
    
    // Add weekly summary
    const totalMeals = days.reduce((total, day) => total + weeklyPlan[day].length, 0);
    const weekTotals = days.reduce((totals, day) => {
        const dayMacros = calculateDayMacros(weeklyPlan[day]);
        totals.calories += dayMacros.calories;
        totals.protein += dayMacros.protein;
        totals.carbs += dayMacros.carbs;
        totals.fat += dayMacros.fat;
        return totals;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
    
    exportText += '📈 WEEKLY SUMMARY\n';
    exportText += '=' .repeat(50) + '\n';
    exportText += `Total Meals: ${totalMeals}\n`;
    exportText += `Total Calories: ${weekTotals.calories}\n`;
    exportText += `Total Protein: ${weekTotals.protein}g\n`;
    exportText += `Total Carbs: ${weekTotals.carbs}g\n`;
    exportText += `Total Fat: ${weekTotals.fat}g\n\n`;
    exportText += `Average Daily Protein: ${Math.round(weekTotals.protein / 7)}g\n`;
    exportText += `Average Daily Carbs: ${Math.round(weekTotals.carbs / 7)}g\n`;
    exportText += `Average Daily Fat: ${Math.round(weekTotals.fat / 7)}g\n\n`;
    exportText += `Generated on ${new Date().toLocaleDateString()}\n`;
    exportText += 'Created with MealPlan Pro 🍽️';
    
    return exportText;
}

// Show export modal
function showExportModal(exportData) {
    const modal = document.createElement('div');
    modal.className = 'export-modal show';
    modal.innerHTML = `
        <div class="export-content">
            <h3>Export Meal Plan</h3>
            <div class="export-text">${exportData}</div>
            <div class="export-actions">
                <button class="btn-secondary" onclick="copyToClipboard('${exportData.replace(/'/g, "\\'")}')">Copy to Clipboard</button>
                <button class="btn-primary" onclick="downloadPlan('${exportData.replace(/'/g, "\\'")}')">Download</button>
                <button class="btn-secondary" onclick="closeExportModal()">Close</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeExportModal();
        }
    });
}

// Close export modal
function closeExportModal() {
    const modal = document.querySelector('.export-modal');
    if (modal) {
        modal.remove();
    }
}

// Copy to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Meal plan copied to clipboard!');
    }).catch(() => {
        showToast('Failed to copy to clipboard');
    });
}

// Download plan as text file
function downloadPlan(text) {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meal-plan-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Meal plan downloaded!');
}

// Utility functions
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #48bb78;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        z-index: 10001;
        animation: slideInRight 0.3s ease;
        font-weight: 500;
    `;
    toast.textContent = message;
    
    if (!document.querySelector('#toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            @keyframes slideInRight {
                from { opacity: 0; transform: translateX(100px); }
                to { opacity: 1; transform: translateX(0); }
            }
            @keyframes slideOutRight {
                from { opacity: 1; transform: translateX(0); }
                to { opacity: 0; transform: translateX(100px); }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #fed7d7;
        color: #e53e3e;
        padding: 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        z-index: 10001;
        text-align: center;
    `;
    errorDiv.innerHTML = `<h3>Error</h3><p>${message}</p>`;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 5000);
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
            case 'e':
                e.preventDefault();
                exportPlan();
                break;
            case 'r':
                e.preventDefault();
                if (confirm('Refresh the meal plan?')) {
                    location.reload();
                }
                break;
        }
    }
    
    if (e.key === 'Escape') {
        closeExportModal();
    }
});

// Add some visual enhancements
document.addEventListener('DOMContentLoaded', function() {
    // Add loading animation to stats
    const statCards = document.querySelectorAll('.stat-card span');
    statCards.forEach((card, index) => {
        setTimeout(() => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'all 0.5s ease';
            
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100);
        }, index * 100);
    });
    
    // Add hover effects to day columns
    const dayColumns = document.querySelectorAll('.day-column');
    dayColumns.forEach(column => {
        column.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        column.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}); 