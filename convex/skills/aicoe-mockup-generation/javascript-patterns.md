# JavaScript Interactivity Patterns for HTML Mockups

## Purpose

Comprehensive JavaScript patterns and architecture for creating interactive HTML mockups with advanced functionality. All mockups must include state management, API simulation, workflow controllers, and complete use case demonstration.

**For mockup generation**: See `SKILL.md`
**For design system**: See `design-system-guide.md`
**For quality checklist**: See `reference/quality-checklist.md`

---

## Required JavaScript Features

**Every mockup MUST include**:
- ✓ State management object
- ✓ Simulated API layer with sample data
- ✓ Workflow controller for multi-step flows
- ✓ Form validation (if forms present)
- ✓ Event handlers for all interactions
- ✓ Error handling and user feedback
- ✓ Loading states for async operations
- ✓ Console logging for debugging
- ✓ localStorage for data persistence
- ✓ Complete use case workflow simulation

---

## Advanced Interactions Overview

Mockups must include **advanced JavaScript functionality** with:
- State management for workflow tracking
- Simulated API calls with sample data
- Complete workflow navigation
- Form validation and submission
- Dynamic content rendering
- Error handling and edge cases
- Data persistence (localStorage)
- Real-time UI updates

---

## 1. State Management Pattern

### Application State Object

```javascript
// Application State
const AppState = {
    // Workflow tracking
    currentStep: 1,
    totalSteps: 4,
    workflowComplete: false,

    // User data
    currentUser: {
        id: 'USR_001',
        name: 'John Morrison',
        role: 'Admin'
    },

    // Workflow data
    formData: {},
    searchQuery: '',
    filters: {},
    selectedItems: [],

    // UI state
    loading: false,
    error: null,
    notifications: []
};
```

**Usage**:
- Track current workflow step
- Store form data between steps
- Manage UI loading/error states
- Keep user session information
- Store filters and search state

**Best Practices**:
- Initialize all properties with default values
- Use descriptive property names
- Group related properties together
- Keep state flat when possible
- Document state structure in comments

---

## 2. Simulated API Layer Pattern

### Mock API with Sample Data

```javascript
// Mock API with sample data from PRD
const API = {
    // Simulate network delay
    async delay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    // Fetch data
    async fetchUsers() {
        await this.delay();
        return {
            success: true,
            data: [
                { id: 'USR_001', name: 'John Morrison', role: 'Admin' },
                { id: 'USR_002', name: 'Sarah Chen', role: 'Analyst' },
                { id: 'USR_003', name: 'Michael Johnson', role: 'Manager' }
            ]
        };
    },

    // Submit data
    async submitForm(data) {
        await this.delay();
        // Validate
        if (!data.email) {
            return { success: false, error: 'Email required' };
        }
        return { success: true, message: 'Form submitted successfully' };
    },

    // Update item
    async updateItem(id, data) {
        await this.delay();
        return { success: true, message: `Item ${id} updated`, data: data };
    },

    // Delete item
    async deleteItem(id) {
        await this.delay();
        return { success: true, message: `Item ${id} deleted` };
    },

    // Search/filter
    async search(query, filters) {
        await this.delay();
        // Simulate filtering logic
        const results = [/* filtered data */];
        return { success: true, data: results, total: results.length };
    }
};
```

**Key Features**:
- Always include realistic delay (500ms typical)
- Return consistent response format: `{ success, data, error }`
- Use sample data from PRD/synthetic-data.json
- Include validation logic
- Simulate success and error cases

**Response Format**:
```javascript
// Success response
{ success: true, data: {...}, message: 'Operation successful' }

// Error response
{ success: false, error: 'Error message' }
```

---

## 3. Workflow Controller Pattern

### Workflow Class for Multi-Step Flows

```javascript
// Manage use case workflow
class WorkflowController {
    constructor(useCaseId, totalSteps) {
        this.useCaseId = useCaseId;
        this.totalSteps = totalSteps;
        this.currentStep = 1;
        this.state = {};
    }

    // Advance to next step
    nextStep() {
        if (this.currentStep < this.totalSteps) {
            this.currentStep++;
            this.updateUI();
            this.logProgress();
        }
    }

    // Go back to previous step
    previousStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.updateUI();
        }
    }

    // Update UI based on current step
    updateUI() {
        // Hide all step containers
        document.querySelectorAll('.step-container').forEach(container => {
            container.style.display = 'none';
        });

        // Show current step
        const currentContainer = document.getElementById(`step-${this.currentStep}`);
        if (currentContainer) {
            currentContainer.style.display = 'block';
        }

        // Update progress indicator
        this.updateProgress();
    }

    // Update progress bar
    updateProgress() {
        const progress = (this.currentStep / this.totalSteps) * 100;
        const progressBar = document.getElementById('workflow-progress');
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }
    }

    // Log workflow progress
    logProgress() {
        console.log(`Use Case ${this.useCaseId}: Step ${this.currentStep} of ${this.totalSteps}`);
    }

    // Complete workflow
    complete() {
        console.log(`Use Case ${this.useCaseId}: Workflow completed`);
        this.showSuccessMessage();
    }

    // Show success message
    showSuccessMessage() {
        const notification = document.createElement('div');
        notification.className = 'notification success';
        notification.textContent = 'Workflow completed successfully!';
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }

    // Handle errors
    handleError(error) {
        console.error(`Use Case ${this.useCaseId} Error:`, error);
        this.showError(error);
    }

    // Show error message
    showError(message) {
        const notification = document.createElement('div');
        notification.className = 'notification error';
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 5000);
    }
}
```

**Usage Example**:
```javascript
// Initialize workflow
const workflow = new WorkflowController('UC001', 4);

// Navigate
workflow.nextStep();  // Go to step 2
workflow.previousStep();  // Go back to step 1
workflow.complete();  // Mark workflow complete
```

---

## 4. Form Validation Pattern

### Comprehensive Form Validation

```javascript
// Comprehensive form validation
const FormValidator = {
    // Validate email
    isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    // Validate required field
    isRequired(value) {
        return value !== null && value !== undefined && value.trim() !== '';
    },

    // Validate min length
    minLength(value, min) {
        return value.length >= min;
    },

    // Validate max length
    maxLength(value, max) {
        return value.length <= max;
    },

    // Validate number range
    inRange(value, min, max) {
        const num = parseFloat(value);
        return !isNaN(num) && num >= min && num <= max;
    },

    // Validate form
    validateForm(formData, rules) {
        const errors = {};

        for (const [field, fieldRules] of Object.entries(rules)) {
            const value = formData[field];

            if (fieldRules.required && !this.isRequired(value)) {
                errors[field] = `${field} is required`;
            } else if (fieldRules.email && !this.isValidEmail(value)) {
                errors[field] = 'Invalid email format';
            } else if (fieldRules.minLength && !this.minLength(value, fieldRules.minLength)) {
                errors[field] = `Minimum ${fieldRules.minLength} characters required`;
            } else if (fieldRules.maxLength && !this.maxLength(value, fieldRules.maxLength)) {
                errors[field] = `Maximum ${fieldRules.maxLength} characters allowed`;
            } else if (fieldRules.range && !this.inRange(value, fieldRules.range[0], fieldRules.range[1])) {
                errors[field] = `Value must be between ${fieldRules.range[0]} and ${fieldRules.range[1]}`;
            }
        }

        return errors;
    },

    // Display errors
    displayErrors(errors) {
        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        document.querySelectorAll('.field-error').forEach(el => {
            el.classList.remove('field-error');
        });

        // Display new errors
        for (const [field, message] of Object.entries(errors)) {
            const input = document.getElementById(field);
            if (input) {
                input.classList.add('field-error');
                const errorEl = document.createElement('span');
                errorEl.className = 'error-message';
                errorEl.textContent = message;
                input.parentElement.appendChild(errorEl);
            }
        }
    }
};
```

**Validation Rules Example**:
```javascript
const rules = {
    email: { required: true, email: true },
    name: { required: true, minLength: 2, maxLength: 50 },
    age: { required: true, range: [18, 120] },
    message: { required: true, minLength: 10 }
};

const errors = FormValidator.validateForm(formData, rules);
if (Object.keys(errors).length > 0) {
    FormValidator.displayErrors(errors);
}
```

---

## 5. Event Handling Pattern

### Application Initialization

```javascript
// Initialize application
function initializeApp() {
    console.log('Initializing application...');

    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Load saved state from localStorage
    loadState();

    // Setup event listeners
    setupEventListeners();

    // Initialize workflow
    initializeWorkflow();

    // Load initial data
    loadInitialData();
}

// Run on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
```

### Event Listener Setup

```javascript
// Setup all event listeners
function setupEventListeners() {
    // Button clicks
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', handleButtonClick);
    });

    // Form submissions
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', handleFormSubmit);
    });

    // Input changes
    document.querySelectorAll('input, textarea, select').forEach(input => {
        input.addEventListener('change', handleInputChange);
    });

    // Search input
    const searchInput = document.getElementById('search');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }

    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboardNavigation);
}
```

### Button Click Handler

```javascript
// Handle button clicks
function handleButtonClick(event) {
    const button = event.currentTarget;
    const action = button.dataset.action;

    console.log('Button clicked:', action);

    switch(action) {
        case 'next':
            workflow.nextStep();
            break;
        case 'previous':
            workflow.previousStep();
            break;
        case 'submit':
            handleSubmit();
            break;
        case 'cancel':
            handleCancel();
            break;
        case 'delete':
            handleDelete(button.dataset.id);
            break;
        case 'edit':
            handleEdit(button.dataset.id);
            break;
        default:
            console.log('Unknown action:', action);
    }
}
```

### Form Submission Handler

```javascript
// Handle form submission
async function handleFormSubmit(event) {
    event.preventDefault();
    const form = event.target;

    // Get form data
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // Validate
    const rules = {
        email: { required: true, email: true },
        name: { required: true, minLength: 2 },
        message: { required: true, minLength: 10 }
    };

    const errors = FormValidator.validateForm(data, rules);

    if (Object.keys(errors).length > 0) {
        FormValidator.displayErrors(errors);
        return;
    }

    // Show loading
    showLoading();

    // Submit via API
    try {
        const result = await API.submitForm(data);

        if (result.success) {
            showNotification('Success!', 'success');
            form.reset();
            workflow.nextStep();
        } else {
            showNotification(result.error, 'error');
        }
    } catch (error) {
        showNotification('An error occurred', 'error');
        console.error(error);
    } finally {
        hideLoading();
    }
}
```

### Utility Functions

```javascript
// Debounce utility for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Show loading overlay
function showLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = 'flex';
    }
}

// Hide loading overlay
function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}
```

---

## 6. Data Persistence Pattern

### LocalStorage State Management

```javascript
// Save state to localStorage
function saveState() {
    try {
        localStorage.setItem('appState', JSON.stringify(AppState));
        console.log('State saved');
    } catch (error) {
        console.error('Failed to save state:', error);
    }
}

// Load state from localStorage
function loadState() {
    try {
        const saved = localStorage.getItem('appState');
        if (saved) {
            Object.assign(AppState, JSON.parse(saved));
            console.log('State loaded');
        }
    } catch (error) {
        console.error('Failed to load state:', error);
    }
}

// Clear saved state
function clearState() {
    localStorage.removeItem('appState');
    console.log('State cleared');
}

// Auto-save on state changes
function enableAutoSave() {
    // Save state every 5 seconds if changed
    setInterval(() => {
        saveState();
    }, 5000);
}
```

---

## Complete JavaScript Template

### Minimal Complete Example

```javascript
// Application State
const AppState = {
    currentStep: 1,
    totalSteps: 3,
    formData: {},
    loading: false
};

// Mock API
const API = {
    async delay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    async submitData(data) {
        await this.delay();
        return { success: true, message: 'Data submitted' };
    }
};

// Initialize
function initializeApp() {
    console.log('App initialized');
    lucide.createIcons();
    setupEventListeners();
}

// Event listeners
function setupEventListeners() {
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', handleButtonClick);
    });
}

// Button handler
function handleButtonClick(event) {
    const action = event.currentTarget.dataset.action;
    console.log('Action:', action);

    if (action === 'submit') {
        handleSubmit();
    }
}

// Submit handler
async function handleSubmit() {
    showLoading();

    try {
        const result = await API.submitData(AppState.formData);
        if (result.success) {
            showNotification('Success!', 'success');
        }
    } catch (error) {
        showNotification('Error occurred', 'error');
    } finally {
        hideLoading();
    }
}

// Utilities
function showLoading() {
    AppState.loading = true;
    document.getElementById('loading-overlay')?.classList.add('active');
}

function hideLoading() {
    AppState.loading = false;
    document.getElementById('loading-overlay')?.classList.remove('active');
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
```

---

## Best Practices

### Console Logging
- Log all workflow state changes
- Log API calls and responses
- Log errors with context
- Use descriptive log messages

### Error Handling
- Always use try-catch for async operations
- Provide user-friendly error messages
- Log errors to console for debugging
- Show error notifications to users

### State Management
- Initialize all state properties
- Use const for state objects
- Update state atomically
- Consider immutability for complex state

### API Simulation
- Always include realistic delays (500ms)
- Return consistent response format
- Simulate both success and error cases
- Use sample data from PRD

### Code Organization
- Group related functions together
- Use consistent naming conventions
- Comment complex logic
- Keep functions focused and small

---

## Testing Checklist

After implementing JavaScript, verify:
- [ ] State management object properly initialized
- [ ] All API methods return consistent format
- [ ] Workflow controller navigates correctly
- [ ] Form validation works with all rules
- [ ] Event listeners attached to all interactive elements
- [ ] Error handling present for all async operations
- [ ] Loading states shown during operations
- [ ] Notifications display correctly
- [ ] Console logs provide useful debugging info
- [ ] LocalStorage save/load works correctly
- [ ] Complete use case workflow can be executed

---

**For complete mockup templates**: See `templates/mockup-template.html`
**For design integration**: See `design-system-guide.md`
**For quality verification**: See `reference/quality-checklist.md`
