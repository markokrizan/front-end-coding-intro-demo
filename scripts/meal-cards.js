// Meal Cards JavaScript functionality

// Global variables
let meals = [];
let filteredMeals = [];
let selectedMeal = null;
let selectedDay = null;

// Load meals data and initialize the page
document.addEventListener('DOMContentLoaded', async function() {
    await loadMeals();
    initializeFilters();
    initializeModals();
    initializeDragAndDrop();
    initializeQuickAdd();
    renderMeals();
});

// Load meals from JSON file
async function loadMeals() {
    try {
        const response = await fetch('data/meals.json');
        const data = await response.json();
        meals = data.meals;
        filteredMeals = [...meals];
        
        // Load meal assignments from localStorage
        const savedAssignments = localStorage.getItem('mealAssignments');
        if (savedAssignments) {
            const assignments = JSON.parse(savedAssignments);
            meals.forEach(meal => {
                if (assignments[meal.id]) {
                    meal.assignedDay = assignments[meal.id];
                }
            });
        }
    } catch (error) {
        console.error('Error loading meals:', error);
        showError('Failed to load meals. Please refresh the page.');
    }
}

// Initialize filter functionality
function initializeFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Filter meals
            const filter = this.dataset.filter;
            filterMeals(filter);
        });
    });
}

// Filter meals by category
function filterMeals(category) {
    if (category === 'all') {
        filteredMeals = [...meals];
    } else {
        filteredMeals = meals.filter(meal => meal.category === category);
    }
    
    renderMeals();
}

// Render meals to the grid
function renderMeals() {
    const mealGrid = document.getElementById('mealGrid');
    
    if (filteredMeals.length === 0) {
        mealGrid.innerHTML = '<div class="loading">No meals found</div>';
        return;
    }
    
    mealGrid.innerHTML = filteredMeals.map(meal => createMealCard(meal)).join('');
    
    // Add event listeners to meal cards
    addMealCardListeners();
}

// Create HTML for a meal card
function createMealCard(meal) {
    const dayTag = meal.assignedDay ? 
        `<div class="day-tag">${capitalizeFirst(meal.assignedDay)}</div>` : '';
    
    return `
        <div class="meal-card" data-meal-id="${meal.id}" draggable="true">
            ${dayTag}
            <div class="meal-card-header">
                <span class="meal-emoji">${meal.image}</span>
                <h3>${meal.name}</h3>
                <div class="meal-category">${meal.category}</div>
            </div>
            <div class="meal-card-body">
                <p class="meal-description">${meal.description}</p>
                <div class="meal-macros">
                    <div class="macro calories">
                        <div class="macro-label">Cal</div>
                        <div class="macro-value">${meal.macros.calories}</div>
                    </div>
                    <div class="macro protein">
                        <div class="macro-label">Protein</div>
                        <div class="macro-value">${meal.macros.protein}g</div>
                    </div>
                    <div class="macro carbs">
                        <div class="macro-label">Carbs</div>
                        <div class="macro-value">${meal.macros.carbs}g</div>
                    </div>
                    <div class="macro fat">
                        <div class="macro-label">Fat</div>
                        <div class="macro-value">${meal.macros.fat}g</div>
                    </div>
                </div>
                <div class="meal-actions">
                    <button class="btn-add" onclick="showDayModal(${meal.id})">Add to Day</button>
                    <button class="btn-info" onclick="showMealDetails(${meal.id})">ℹ️</button>
                </div>
            </div>
        </div>
    `;
}

// Add event listeners to meal cards
function addMealCardListeners() {
    const mealCards = document.querySelectorAll('.meal-card');
    
    mealCards.forEach(card => {
        // Drag events
        card.addEventListener('dragstart', handleDragStart);
        card.addEventListener('dragend', handleDragEnd);
        
        // Touch events for mobile
        card.addEventListener('touchstart', handleTouchStart, { passive: false });
        card.addEventListener('touchmove', handleTouchMove, { passive: false });
        card.addEventListener('touchend', handleTouchEnd);
    });
}

// Drag and drop functionality
function initializeDragAndDrop() {
    // Make day buttons drop zones
    const dayButtons = document.querySelectorAll('.day-btn');
    
    dayButtons.forEach(button => {
        button.addEventListener('dragover', handleDragOver);
        button.addEventListener('drop', handleDrop);
        button.addEventListener('dragenter', handleDragEnter);
        button.addEventListener('dragleave', handleDragLeave);
    });
}

// Drag event handlers
function handleDragStart(e) {
    this.classList.add('dragging');
    e.dataTransfer.setData('text/plain', this.dataset.mealId);
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    e.preventDefault();
    this.classList.add('drag-over');
}

function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    const mealId = parseInt(e.dataTransfer.getData('text/plain'));
    const day = this.dataset.day;
    
    assignMealToDay(mealId, day);
}

// Touch event handlers for mobile drag and drop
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
    
    // Start dragging if moved enough
    if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
        draggedElement.classList.add('dragging');
        draggedElement.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    }
}

function handleTouchEnd(e) {
    if (!draggedElement) return;
    
    draggedElement.classList.remove('dragging');
    draggedElement.style.transform = '';
    
    // Find element under touch point
    const touch = e.changedTouches[0];
    const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
    const dayButton = elementBelow?.closest('.day-btn');
    
    if (dayButton) {
        const mealId = parseInt(draggedElement.dataset.mealId);
        const day = dayButton.dataset.day;
        assignMealToDay(mealId, day);
    }
    
    touchStartPos = null;
    draggedElement = null;
}

// Assign meal to a specific day
function assignMealToDay(mealId, day) {
    const meal = meals.find(m => m.id === mealId);
    if (!meal) return;
    
    meal.assignedDay = day;
    
    // Save to localStorage
    saveMealAssignments();
    
    // Re-render meals to show the day tag
    renderMeals();
    
    // Show success message
    showToast(`${meal.name} added to ${capitalizeFirst(day)}!`);
}

// Save meal assignments to localStorage
function saveMealAssignments() {
    const assignments = {};
    meals.forEach(meal => {
        if (meal.assignedDay) {
            assignments[meal.id] = meal.assignedDay;
        }
    });
    localStorage.setItem('mealAssignments', JSON.stringify(assignments));
}

// Initialize modal functionality
function initializeModals() {
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.close');
    
    // Close modal when clicking close button
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });
    
    // Close modal when clicking outside
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal(this);
            }
        });
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal.show');
            if (openModal) {
                closeModal(openModal);
            }
        }
    });
}

// Show meal details modal
function showMealDetails(mealId) {
    const meal = meals.find(m => m.id === mealId);
    if (!meal) return;
    
    const modal = document.getElementById('mealModal');
    const detailsContainer = document.getElementById('mealDetails');
    
    detailsContainer.innerHTML = `
        <div class="meal-detail-header">
            <div class="meal-detail-emoji">${meal.image}</div>
            <h2 class="meal-detail-title">${meal.name}</h2>
            <div class="meal-detail-category">${meal.category}</div>
        </div>
        
        <div class="meal-detail-macros">
            <div class="macro calories">
                <div class="macro-label">Calories</div>
                <div class="macro-value">${meal.macros.calories}</div>
            </div>
            <div class="macro protein">
                <div class="macro-label">Protein</div>
                <div class="macro-value">${meal.macros.protein}g</div>
            </div>
            <div class="macro carbs">
                <div class="macro-label">Carbs</div>
                <div class="macro-value">${meal.macros.carbs}g</div>
            </div>
            <div class="macro fat">
                <div class="macro-label">Fat</div>
                <div class="macro-value">${meal.macros.fat}g</div>
            </div>
        </div>
        
        <div class="meal-detail-section">
            <h4>Description</h4>
            <p>${meal.description}</p>
        </div>
        
        <div class="meal-detail-section">
            <h4>Prep Time</h4>
            <p>${meal.prepTime}</p>
        </div>
        
        <div class="meal-detail-section">
            <h4>Ingredients</h4>
            <ul class="ingredients-list">
                ${meal.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
            </ul>
        </div>
        
        <div class="meal-detail-section">
            <h4>Instructions</h4>
            <div class="instructions">${meal.instructions}</div>
        </div>
    `;
    
    showModal(modal);
}

// Show day selection modal
function showDayModal(mealId) {
    selectedMeal = mealId;
    const modal = document.getElementById('dayModal');
    showModal(modal);
}

// Show modal
function showModal(modal) {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal(modal) {
    modal.classList.remove('show');
    document.body.style.overflow = '';
}

// Initialize quick add functionality
function initializeQuickAdd() {
    const dayButtons = document.querySelectorAll('.day-btn');
    const daySelectButtons = document.querySelectorAll('.day-select-btn');
    
    // Quick add day buttons
    dayButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (selectedMeal) {
                const day = this.dataset.day;
                assignMealToDay(selectedMeal, day);
                selectedMeal = null;
            } else {
                // Toggle selection for visual feedback
                this.classList.toggle('selected');
                selectedDay = this.classList.contains('selected') ? this.dataset.day : null;
            }
        });
    });
    
    // Day selection modal buttons
    daySelectButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (selectedMeal) {
                const day = this.dataset.day;
                assignMealToDay(selectedMeal, day);
                selectedMeal = null;
                closeModal(document.getElementById('dayModal'));
            }
        });
    });
}

// Utility functions
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function showToast(message) {
    // Create toast element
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
    
    // Add CSS animation
    if (!document.querySelector('#toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(100px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            @keyframes slideOutRight {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(100px);
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    // Remove toast after 3 seconds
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
    const mealGrid = document.getElementById('mealGrid');
    mealGrid.innerHTML = `
        <div style="text-align: center; padding: 3rem; color: #e53e3e;">
            <h3>Error</h3>
            <p>${message}</p>
        </div>
    `;
}

// Add some interactive enhancements
document.addEventListener('DOMContentLoaded', function() {
    // Add loading animation
    const mealGrid = document.getElementById('mealGrid');
    mealGrid.innerHTML = '<div class="loading">Loading delicious meals...</div>';
    
    // Add hover effects to filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            if (!this.classList.contains('active')) {
                this.style.transform = 'translateY(-2px)';
            }
        });
        
        button.addEventListener('mouseleave', function() {
            if (!this.classList.contains('active')) {
                this.style.transform = '';
            }
        });
    });
    
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('.btn-add, .btn-info, .day-btn, .day-select-btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => {
                if (ripple.parentNode) {
                    ripple.parentNode.removeChild(ripple);
                }
            }, 600);
        });
    });
}); 